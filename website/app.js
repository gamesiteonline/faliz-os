import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getFirestore,
  doc,
  getDoc,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";
import { DEFAULT_CONTENT, sanitizeContent } from "./site-content.js";

const $ = (selector) => document.querySelector(selector);

function render(content) {
  $("#hero-copy").textContent = content.heroCopy;
  $("#hero-download").href = content.isoUrl;
  $("#release-download").href = content.isoUrl;
  $("#checksum-link").href = content.checksumUrl;
  $("#guide-download").href = content.guideUrl;
  $("#checksum").textContent = content.sha256;
}

render(DEFAULT_CONTENT);

if (firebaseConfig?.apiKey) {
  try {
    const db = getFirestore(initializeApp(firebaseConfig));
    const snap = await getDoc(doc(db, "siteContent", "home"));
    if (snap.exists()) render(sanitizeContent(snap.data()));
  } catch (error) {
    // The page keeps working with the built-in release details.
    console.info("Showing built-in release details.", error?.code || "");
  }
}

const copyButton = $("#copy-checksum");
copyButton?.addEventListener("click", async () => {
  const value = $("#checksum").textContent.trim();
  try {
    await navigator.clipboard.writeText(value);
    copyButton.textContent = "Copied";
  } catch {
    copyButton.textContent = "Copy failed";
  }
  setTimeout(() => (copyButton.textContent = "Copy hash"), 1800);
});
