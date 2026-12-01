# FALIZ OS website

This folder contains the public FALIZ OS download page and the protected `admin.html` control center. The site is deployed to Firebase project `faliz-os` at https://faliz-os.web.app/.

## Public and private pages

The public download page is `https://faliz-os.web.app/`. The control center is `https://faliz-os.web.app/admin.html`. The control center shell is public, but the editing dashboard appears only after Firebase authenticates an account whose email is listed in `firebase-config.js`; Firestore rules enforce the same allowlist on writes.

## One-time Firebase Authentication setup

In [Firebase Console](https://console.firebase.google.com/project/faliz-os/overview), open Authentication → Sign-in method and enable Email/Password and Google. The page already contains both buttons. To enable GitHub, create a GitHub OAuth App, set its callback URL to the Firebase-provided OAuth redirect URL, and add the GitHub client ID and secret in the Firebase GitHub provider settings. The admin allowlist currently contains `12345678demox@gmail.com`; change it in both `firebase-config.js` and `firestore.rules` if a different administrator should control the site.

Firestore is deployed with public reads for the release document and writes restricted to the allowlisted authenticated admin email. The first email/password admin account must be created in Firebase Authentication; Google login can use the allowlisted Google account after Google sign-in is enabled.

## Deploy

From this directory, after Firebase CLI login:

```bash
npx firebase-tools use faliz-os
npx firebase-tools deploy --only hosting,firestore
```

The current release is configured with the BUILD 04.2 ISO, checksum, and ten-image boot-guide ZIP links. The admin editor can update those URLs, the SHA-256 value, and the hero tagline without rebuilding the site.
