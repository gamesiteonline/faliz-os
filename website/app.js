import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getFirestore,
  doc,
  getDoc,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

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
function apply(c) {
  document.querySelector("#hero-copy").textContent = c.heroCopy;
  for (const id of ["hero-download", "release-download"])
    document.querySelector("#" + id).href = c.isoUrl;
  document.querySelector("#checksum-link").href = c.checksumUrl;
  document.querySelector("#guide-download").href = c.guideUrl;
  document.querySelector("#checksum").textContent = c.sha256;
}
apply(fallback);
if (firebaseConfig?.apiKey) {
  try {
    const db = getFirestore(initializeApp(firebaseConfig));
    const snap = await getDoc(doc(db, "siteContent", "home"));
    if (snap.exists()) apply({ ...fallback, ...snap.data() });
  } catch (e) {
    console.info("Using release fallback", e.message);
  }
}
