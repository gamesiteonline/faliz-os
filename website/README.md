# FALIZ OS website

The public FALIZ OS download page and the protected `admin.html` account page. Deployed to Firebase project `faliz-os` at https://faliz-os.web.app/.

## Files

- `index.html`, `styles.css`, `app.js`: public download page.
- `admin.html`, `admin.js`: sign-in page and release editor.
- `site-content.js`: default release values, URL allowlist, and validation shared by both pages.
- `firebase-config.js`: Firebase web config and the admin email list.
- `firestore.rules`: database security rules.
- `firebase.json`: hosting config, including security headers and the Content Security Policy.

## Admin access

The admin account is `12345678demox@gmail.com`. It is set in two places, which must match: `adminEmails` in `firebase-config.js`, and the email in `firestore.rules`.

Only this account can edit the site, and only after its email is verified. Public sign-up is disabled.

1. In Firebase Console → Authentication → Sign-in method, enable Email/Password and Google. GitHub is optional and needs an OAuth app.
2. In Firebase Console → Authentication → Users, add the admin account with a password.
3. Sign in on `admin.html`. Click the verification link sent to the admin email, then select "I have verified". Editing unlocks after that.

Google sign-in works for the admin account once Google is enabled. Google accounts are already verified.

## Release content

The editor changes the hero tagline, the release-hub and checksum links, the boot-guide link, and the SHA-256 value. Release links must point to the FALIZ GitHub release hub or a release asset on `https://github.com/gamesiteonline/faliz-os/releases/`. BUILD 07 is supplied as two release parts because GitHub limits individual assets to below 2 GiB; the release notes explain reconstruction and verification. The same rule is enforced in the browser and in `firestore.rules`.

## Security

- Firestore allows public reads of the one `siteContent/home` document. Writes need a verified admin token, and the document must match a strict schema (allowed fields, length limits, release-only URLs, lowercase 64-character SHA-256).
- Unverified email/password accounts cannot pass the admin check, so no one can take the admin role by signing up with that address.
- The page sends a Content Security Policy, `frame-ancestors 'none'`, HSTS, `nosniff`, a strict referrer policy, and a restrictive permissions policy.
- Values from the database are treated as text. The public page falls back to built-in values if the database is unreachable or holds invalid data.

Recommended next step: enable Firebase App Check (reCAPTCHA Enterprise or Turnstile) for Firestore, which limits scripted abuse of the public read endpoint.

## Deploy

From this directory, after Firebase CLI login:

```bash
npx firebase-tools use faliz-os
npx firebase-tools deploy --only hosting,firestore
```

Test the rules before deploying with `npx firebase-tools emulators:start --only firestore` if you want to check changes locally.

The current source release is BUILD 07 / v0.7.0: Ubuntu 24.04 LTS, KDE Plasma Wayland, split ISO parts, checksum, and the preserved ten-image boot-guide ZIP. The editor can update those links, the SHA-256 value, and the tagline without rebuilding the site.
