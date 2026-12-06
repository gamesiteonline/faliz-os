import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getFirestore,
  doc,
  getDoc,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";
import { DEFAULT_CONTENT, sanitizeContent } from "./site-content.js?v=0.7.0";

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
    if (snap.exists()) {
      const remote = sanitizeContent(snap.data());
      // Do not let an older release document make the public page advertise
      // a superseded ISO after a new static release has been deployed.
      if (remote.checksumUrl.includes("/v0.7.0/")) render(remote);
    }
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

const HOLD_TIME = 2500;
const holdButtons = document.querySelectorAll(".hold-button");

function setupHoldButton(button) {
  let timer = 0;
  let startedAt = 0;
  let frame = 0;
  let complete = false;
  let activePointerId = null;
  const label = button.dataset.holdLabel || button.textContent.trim();
  const completeLabel = button.dataset.holdComplete || "Starting download…";

  const reset = (cancelled = false) => {
    window.clearTimeout(timer);
    window.cancelAnimationFrame(frame);
    timer = 0;
    startedAt = 0;
    activePointerId = null;
    button.style.setProperty("--hold-progress", "0%");
    button.classList.remove("is-holding");
    if (cancelled) {
      button.classList.remove("is-cancelled");
      void button.offsetWidth;
      button.classList.add("is-cancelled");
    }
    if (!complete) button.textContent = label;
  };

  const animate = (now) => {
    const progress = Math.min(1, (now - startedAt) / HOLD_TIME);
    button.style.setProperty("--hold-progress", `${progress * 100}%`);
    if (progress < 1 && timer) frame = window.requestAnimationFrame(animate);
  };

  const finish = () => {
    complete = true;
    window.clearTimeout(timer);
    window.cancelAnimationFrame(frame);
    button.style.setProperty("--hold-progress", "100%");
    button.classList.remove("is-holding");
    button.classList.add("is-complete");
    button.textContent = completeLabel;
    window.location.assign(button.href);
  };

  const start = (event) => {
    if (complete || timer) return;
    if (event.type === "pointerdown") {
      activePointerId = event.pointerId;
      button.setPointerCapture?.(event.pointerId);
    }
    event.preventDefault();
    button.classList.remove("is-cancelled");
    button.classList.add("is-holding");
    startedAt = performance.now();
    frame = window.requestAnimationFrame(animate);
    timer = window.setTimeout(finish, HOLD_TIME);
  };

  const stop = (event) => {
    if (
      !timer ||
      (activePointerId !== null && event.pointerId !== activePointerId)
    )
      return;
    event.preventDefault();
    reset(true);
  };

  button.addEventListener("click", (event) => event.preventDefault());
  button.addEventListener("pointerdown", start);
  button.addEventListener("pointerup", stop);
  button.addEventListener("pointercancel", stop);
  button.addEventListener("pointerleave", (event) => {
    if (activePointerId !== null) stop(event);
  });
  button.addEventListener("keydown", (event) => {
    if (event.key === " " || event.key === "Enter") start(event);
  });
  button.addEventListener("keyup", (event) => {
    if (event.key === " " || event.key === "Enter") stop(event);
  });
  button.addEventListener("blur", () => {
    if (timer) reset(true);
  });
}

holdButtons.forEach(setupHoldButton);
