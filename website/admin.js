import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  setPersistence,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  GoogleAuthProvider,
  GithubAuthProvider,
  sendEmailVerification,
  signOut,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { firebaseConfig, adminEmails } from "./firebase-config.js";
import {
  DEFAULT_CONTENT,
  sanitizeContent,
  validateContent,
} from "./site-content.js";

const $ = (selector) => document.querySelector(selector);

function setStatus(element, text, tone = "") {
  element.textContent = text;
  element.dataset.tone = tone;
}

const PROVIDER_LABELS = {
  password: "email",
  "google.com": "Google",
  "github.com": "GitHub",
};

const ERROR_MESSAGES = {
  "invalid-credential": "Email or password is incorrect.",
  "invalid-email": "Enter a valid email address.",
  "user-disabled": "This account has been disabled.",
  "too-many-requests": "Too many attempts. Wait a few minutes and try again.",
  "network-request-failed": "Network error. Check your connection.",
  "popup-blocked":
    "Your browser blocked the sign-in window. Allow pop-ups and try again.",
  "popup-closed-by-user": "The sign-in window was closed before finishing.",
  "account-exists-with-different-credential":
    "This email already uses another sign-in method. Sign in with that method first.",
  "operation-not-allowed": "This sign-in method is not enabled yet.",
  "unauthorized-domain": "This site is not authorized for sign-in.",
  "requires-recent-login": "Sign in again to continue.",
};

function friendlyError(error) {
  const code = (error?.code || "").replace("auth/", "");
  return ERROR_MESSAGES[code] || "Something went wrong. Please try again.";
}

function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

if (!firebaseConfig?.apiKey) {
  setStatus(
    $("#auth-message"),
    "Account sign-in is not configured yet.",
    "error",
  );
  document
    .querySelectorAll("button")
    .forEach((button) => (button.disabled = true));
} else {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);

  const adminSet = new Set(adminEmails.map((email) => email.toLowerCase()));
  const isAdminEmail = (user) =>
    !!user?.email && adminSet.has(user.email.toLowerCase());
  // Editing requires an admin email AND a verified address. Email/password
  // accounts are unverified until the user clicks the link we send.
  const canEdit = (user) => isAdminEmail(user) && user.emailVerified === true;
  const needsVerification = (user) =>
    isAdminEmail(user) && user.emailVerified !== true;

  const persistenceReady = setPersistence(auth, indexedDBLocalPersistence)
    .catch(() => setPersistence(auth, browserLocalPersistence))
    .catch(() => {});

  persistenceReady
    .then(() => getRedirectResult(auth))
    .catch((error) =>
      setStatus($("#auth-message"), friendlyError(error), "error"),
    );

  async function signInWithProvider(provider) {
    await persistenceReady;
    const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (mobile) return signInWithRedirect(auth, provider);
    return signInWithPopup(auth, provider);
  }

  $("#email-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = $("#email").value.trim();
    const password = $("#password").value;
    const submit = $("#email-submit");
    if (!email || !password) {
      setStatus($("#auth-message"), "Enter your email and password.", "error");
      return;
    }
    submit.disabled = true;
    setStatus($("#auth-message"), "Signing in…");
    try {
      await signInWithEmailAndPassword(auth, email, password);
      $("#password").value = "";
      setStatus($("#auth-message"), "");
    } catch (error) {
      setStatus($("#auth-message"), friendlyError(error), "error");
    } finally {
      submit.disabled = false;
    }
  });

  $("#google-login").addEventListener("click", () =>
    run(() => signInWithProvider(new GoogleAuthProvider())),
  );
  $("#github-login").addEventListener("click", () =>
    run(() => signInWithProvider(new GithubAuthProvider())),
  );
  $("#sign-out").addEventListener("click", () => signOut(auth));

  async function run(action) {
    try {
      await action();
    } catch (error) {
      setStatus($("#auth-message"), friendlyError(error), "error");
    }
  }

  $("#resend-verify").addEventListener("click", async () => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      await sendEmailVerification(user);
      setStatus(
        $("#verify-message"),
        "Verification email sent. Check your inbox and spam folder.",
        "ok",
      );
    } catch (error) {
      setStatus($("#verify-message"), friendlyError(error), "error");
    }
  });

  $("#recheck-verify").addEventListener("click", async () => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      // Refresh the token so Firestore rules see email_verified = true.
      await user.reload();
      await user.getIdToken(true);
      await render(auth.currentUser);
      if (!needsVerification(auth.currentUser)) return;
      setStatus(
        $("#verify-message"),
        "Still not verified. Open the link in the email first.",
        "error",
      );
    } catch (error) {
      setStatus($("#verify-message"), friendlyError(error), "error");
    }
  });

  let editorLoaded = false;

  async function loadEditor() {
    if (editorLoaded) return;
    try {
      const snap = await getDoc(doc(db, "siteContent", "home"));
      const values = sanitizeContent(
        snap.exists() ? snap.data() : DEFAULT_CONTENT,
      );
      for (const key of Object.keys(DEFAULT_CONTENT)) {
        $("#" + key).value = values[key];
      }
      editorLoaded = true;
    } catch {
      setStatus(
        $("#save-message"),
        "Could not load the current settings.",
        "error",
      );
    }
  }

  $("#content-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const saveMessage = $("#save-message");
    if (!canEdit(auth.currentUser)) {
      setStatus(
        saveMessage,
        "Only the verified admin account can save changes.",
        "error",
      );
      return;
    }
    const values = {
      heroCopy: $("#heroCopy").value.trim(),
      isoUrl: $("#isoUrl").value.trim(),
      checksumUrl: $("#checksumUrl").value.trim(),
      guideUrl: $("#guideUrl").value.trim(),
      sha256: $("#sha256").value.trim().toLowerCase(),
    };
    const errors = validateContent(values);
    if (errors.length) {
      setStatus(saveMessage, errors.join(" "), "error");
      return;
    }
    try {
      await setDoc(doc(db, "siteContent", "home"), {
        ...values,
        updatedAt: new Date().toISOString(),
      });
      setStatus(
        saveMessage,
        "Saved. The public site now uses these settings.",
        "ok",
      );
    } catch (error) {
      setStatus(
        saveMessage,
        error.code === "permission-denied"
          ? "This account is not allowed to save changes."
          : "Save failed. Check your connection and try again.",
        "error",
      );
    }
  });

  function fillProfile(user) {
    const name = user.displayName || user.email?.split("@")[0] || "FALIZ user";
    $("#profile-name").textContent = name;
    $("#profile-email").textContent = user.email || "No email on this account";
    const providerId = user.providerData[0]?.providerId;
    $("#profile-provider").textContent = `Signed in with ${
      PROVIDER_LABELS[providerId] || "FALIZ account"
    }`;

    // Only https photos are used. The image is an <img> element, not CSS, so
    // a crafted URL cannot break out of a style declaration.
    const avatar = $("#profile-avatar");
    avatar.replaceChildren();
    let photo = null;
    try {
      const parsed = new URL(user.photoURL);
      if (parsed.protocol === "https:") photo = parsed.href;
    } catch {
      photo = null;
    }
    if (photo) {
      const img = document.createElement("img");
      img.src = photo;
      img.alt = "";
      img.referrerPolicy = "no-referrer";
      avatar.append(img);
    } else {
      avatar.textContent = initials(name) || "F";
    }
  }

  async function render(user) {
    const signedIn = !!user;
    $("#auth-panel").classList.toggle("hidden", signedIn);
    $("#dashboard").classList.toggle("hidden", !signedIn);
    if (!signedIn) {
      editorLoaded = false;
      $("#password").value = "";
      return;
    }

    fillProfile(user);
    const pending = needsVerification(user);
    const approved = canEdit(user);

    $("#verify-panel").classList.toggle("hidden", !pending);
    $("#member-note").classList.toggle("hidden", approved || pending);
    $("#editor-section").classList.toggle("hidden", !approved);

    if (approved) await loadEditor();
    else editorLoaded = false;
  }

  onAuthStateChanged(auth, (user) => {
    render(user);
  });
}
