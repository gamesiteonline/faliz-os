// Single source of truth for the release content shown on the public page
// and edited in the admin panel. Firestore rules enforce the same limits.

export const DEFAULT_CONTENT = Object.freeze({
  heroCopy:
    "A focused Debian-based live desktop built around clarity, control, and a polished Wayland experience.",
  isoUrl:
    "https://github.com/gamesiteonline/faliz-os/releases/download/v0.4.2-build04/faliz-os-build-04-live-amd64.iso",
  checksumUrl:
    "https://github.com/gamesiteonline/faliz-os/releases/download/v0.4.2-build04/faliz-os-build-04-live-amd64.iso.sha256",
  guideUrl:
    "https://github.com/gamesiteonline/faliz-os/releases/download/v0.4.2-build04/faliz-os-build-04.2-boot-guide.zip",
  sha256: "c4b9868d52bbde6cb93f83bb0b0bfaf75b8402d22271a6b17fd9731ded39618e",
});

// Only links to FALIZ release assets on GitHub are accepted. This blocks
// javascript:, http:, and look-alike hosts even if the database is tampered with.
const RELEASE_URL =
  /^https:\/\/github\.com\/gamesiteonline\/faliz-os\/releases\/download\/[A-Za-z0-9._\/-]+$/;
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
