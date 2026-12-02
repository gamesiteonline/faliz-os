import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  setPersistence,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  GoogleAuthProvider,
  GithubAuthProvider,
  signOut,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { firebaseConfig, adminEmails } from "./firebase-config.js";
const $ = (s) => document.querySelector(s),
  msg = (text, ok = false) => {
    $("#auth-message").textContent = text;
    $("#auth-message").style.color = ok ? "#9cf06c" : "#ff9da9";
  };
const fallback = {
  heroCopy:
    "A focused Debian-based live desktop built around clarity, control, and a polished Wayland experience.",
  isoUrl:
    "https://github.com/gamesiteonline/faliz-os/releases/download/v0.4.2-build04/faliz-os-build-04-live-amd64.iso",
  checksumUrl:
    "https://github.com/gamesiteonline/faliz-os/releases/download/v0.4.2-build04/faliz-os-build-04-live-amd64.iso.sha256",
  guideUrl:
    "https://github.com/gamesiteonline/faliz-os/releases/download/v0.4.2-build04/faliz-os-build-04.2-boot-guide.zip",
  sha256: "c4b9868d52bbde6cb93f83bb0b0bfaf75b8402d22271a6b17fd9731ded39618e",
};
if (!firebaseConfig?.apiKey) {
  msg("Account sign-in is not configured yet.");
} else {
  const app = initializeApp(firebaseConfig),
    auth = getAuth(app),
    db = getFirestore(app);
  const allow = (u) =>
    u?.email &&
    adminEmails.map((x) => x.toLowerCase()).includes(u.email.toLowerCase());
  const fail = (e) =>
    msg(
      e.code?.replace("auth/", "").replaceAll("-", " ") ||
        "Authentication failed",
    );
  const authReady = setPersistence(auth, indexedDBLocalPersistence).catch(() =>
    setPersistence(auth, browserLocalPersistence),
  );
  authReady.then(() => getRedirectResult(auth)).catch(fail);
  const signInWithProvider = async (provider) => {
    await authReady;
    const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (mobile) return signInWithRedirect(auth, provider);
    return signInWithPopup(auth, provider);
  };
  let signUpMode = false;
  $("#signup-toggle").onclick = () => {
    signUpMode = !signUpMode;
    $("#email-submit").textContent = signUpMode
      ? "Create account"
      : "Log in with email";
    $("#signup-toggle").textContent = signUpMode
      ? "I already have an account"
      : "Sign up with email";
  };
  $("#email-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const email = $("#email").value;
      const password = $("#password").value;
      if (signUpMode)
        await createUserWithEmailAndPassword(auth, email, password);
      else await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      fail(err);
    }
  });
  $("#google-login").onclick = async () => {
    try {
      await signInWithProvider(new GoogleAuthProvider());
    } catch (e) {
      fail(e);
    }
  };
  $("#github-login").onclick = async () => {
    try {
      await signInWithProvider(new GithubAuthProvider());
    } catch (e) {
      fail(e);
    }
  };
  $("#sign-out").onclick = () => signOut(auth);
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      $("#auth-panel").classList.remove("hidden");
      $("#dashboard").classList.add("hidden");
      return;
    }
    $("#auth-panel").classList.add("hidden");
    $("#dashboard").classList.remove("hidden");
    const name = user.displayName || user.email?.split("@")[0] || "FALIZ user";
    const initials = name
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    $("#profile-name").textContent = name;
    $("#profile-email").textContent = user.email || "Email unavailable";
    $("#profile-provider").textContent = `Signed in with ${
      user.providerData[0]?.providerId?.replace("password", "email") ||
      "FALIZ account"
    }`;
    $("#profile-avatar").textContent = initials || "F";
    if (user.photoURL) {
      $("#profile-avatar").style.backgroundImage = `url("${user.photoURL}")`;
      $("#profile-avatar").classList.add("has-photo");
    }
    const approved = allow(user);
    $("#editor-section").classList.toggle("hidden", !approved);
    $("#member-note").classList.toggle("hidden", approved);
    if (!approved) return;
    let data = fallback;
    const snap = await getDoc(doc(db, "siteContent", "home"));
    if (snap.exists()) data = { ...data, ...snap.data() };
    for (const k of Object.keys(data))
      if ($("#" + k)) $("#" + k).value = data[k];
    $("#content-form").onsubmit = async (e) => {
      e.preventDefault();
      const data = {
        heroCopy: $("#heroCopy").value,
        isoUrl: $("#isoUrl").value,
        checksumUrl: $("#checksumUrl").value,
        guideUrl: $("#guideUrl").value,
        sha256: $("#sha256").value,
        updatedAt: new Date().toISOString(),
      };
      try {
        await setDoc(doc(db, "siteContent", "home"), data);
        $("#save-message").textContent =
          "Saved. The public site will use the new content.";
        $("#save-message").style.color = "#9cf06c";
      } catch (err) {
        $("#save-message").textContent = err.message;
        $("#save-message").style.color = "#ff9da9";
      }
    };
  });
}
