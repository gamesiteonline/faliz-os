# FALIZ OS website

This folder contains the public FALIZ OS download page and the protected `admin.html` control center. The public page works immediately with the BUILD 04.2 GitHub release fallback links. Firebase adds editable content and authentication.

## One-time Firebase setup

1. Create or select a Firebase project, for example `faliz-os`.
2. Register a Web App and copy its config into `firebase-config.js`.
3. In Authentication, enable Email/Password and Google. Enable GitHub after creating a GitHub OAuth app and adding its client ID/secret in Firebase Authentication.
4. Create a Firestore database.
5. Replace `admin@example.com` in both `firebase-config.js` and `firestore.rules` with the real admin email. Create that user in Firebase Authentication.
6. Run `npx firebase-tools login` once, then `npx firebase-tools use <project-id>`.

## Deploy

From this directory:

```bash
npx firebase-tools deploy --only hosting,firestore
```

The public page is `https://<project-id>.web.app/`. The admin page is `https://<project-id>.web.app/admin.html`; it remains locked until an approved admin authenticates.
