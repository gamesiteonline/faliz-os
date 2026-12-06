// Single source of truth for the release content shown on the public page
// and edited in the admin panel. Firestore rules enforce the same limits.

export const DEFAULT_CONTENT = Object.freeze({
  heroCopy:
    "Ubuntu 24.04 LTS meets KDE Plasma Wayland in a focused FALIZ desktop built around clarity, control, and a polished live experience.",
  isoUrl:
    "https://github.com/gamesiteonline/faliz-os/releases/tag/v0.7.0",
  checksumUrl:
    "https://github.com/gamesiteonline/faliz-os/releases/download/v0.7.0/faliz-os-build-07-live-amd64.iso.sha256",
  guideUrl:
    "https://github.com/gamesiteonline/faliz-os/releases/download/v0.4.2-build04/faliz-os-build-04.2-boot-guide.zip",
  sha256: "17961d4889005746c9a3701d24d102abd39f25daa70cfc2557da0daf7f15a448",
});

// Only links to the FALIZ release hub or release assets on GitHub are accepted. This blocks
// javascript:, http:, and look-alike hosts even if the database is tampered with.
const RELEASE_URL =
  /^https:\/\/github\.com\/gamesiteonline\/faliz-os\/releases\/(?:tag\/[A-Za-z0-9._-]+|download\/[A-Za-z0-9._\/-]+)$/;
const SHA256 = /^[a-f0-9]{64}$/;
const MAX_TAGLINE = 300;

export const isSafeUrl = (value) =>
  typeof value === "string" && value.length <= 300 && RELEASE_URL.test(value);

export function validateContent(c) {
  const errors = [];
  if (
    typeof c.heroCopy !== "string" ||
    c.heroCopy.trim().length === 0 ||
    c.heroCopy.length > MAX_TAGLINE
  ) {
    errors.push(`Hero tagline must be 1 to ${MAX_TAGLINE} characters.`);
  }
  const urlFields = [
    ["isoUrl", "ISO download URL"],
    ["checksumUrl", "Checksum URL"],
    ["guideUrl", "Boot-guide ZIP URL"],
  ];
  for (const [key, label] of urlFields) {
    if (!isSafeUrl(c[key])) {
      errors.push(`${label} must be a FALIZ release link on GitHub.`);
    }
  }
  if (typeof c.sha256 !== "string" || !SHA256.test(c.sha256)) {
    errors.push("SHA-256 must be 64 lowercase hex characters.");
  }
  return errors;
}

// Returns a complete, safe content object. Any invalid field falls back to the
// default, so a bad document can never break the public download links.
export function sanitizeContent(raw) {
  const out = { ...DEFAULT_CONTENT };
  if (!raw || typeof raw !== "object") return out;
  if (
    typeof raw.heroCopy === "string" &&
    raw.heroCopy.trim() &&
    raw.heroCopy.length <= MAX_TAGLINE
  ) {
    out.heroCopy = raw.heroCopy.trim();
  }
  for (const key of ["isoUrl", "checksumUrl", "guideUrl"]) {
    if (isSafeUrl(raw[key])) out[key] = raw[key];
  }
  if (typeof raw.sha256 === "string") {
    const hash = raw.sha256.trim().toLowerCase();
    if (SHA256.test(hash)) out.sha256 = hash;
  }
  return out;
}
