import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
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
  msg("Add Firebase config in firebase-config.js before using admin login.");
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
  $("#email-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(
        auth,
        $("#email").value,
        $("#password").value,
      );
    } catch (err) {
      fail(err);
    }
  });
  $("#google-login").onclick = async () => {
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (e) {
      fail(e);
    }
  };
  $("#github-login").onclick = async () => {
    try {
      await signInWithPopup(auth, new GithubAuthProvider());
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
    if (!allow(user)) {
      msg("This account is not on the admin allowlist.");
      await signOut(auth);
      return;
    }
    $("#auth-panel").classList.add("hidden");
    $("#dashboard").classList.remove("hidden");
    $("#signed-in-as").textContent = `Signed in as ${user.email}`;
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
