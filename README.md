# Harbor

Search free public APIs by category. Create an account and save the ones you want to come back to.

The list comes from the [public APIs directory](https://publicapis.lol). Refresh the local copy with `npm run catalog` before you build.

## Run locally

```bash
npm install
npm run catalog
npm run dev
```

## Firebase

Harbor uses Firebase Auth for accounts and Firestore for saved APIs. Hosting is a static export in the `out` folder.

1. Create a new Firebase project. Do not reuse the design gallery project.
2. Turn on Email/Password sign-in.
3. Create a Firestore database.
4. Copy `.env.example` to `.env.local` and paste the web app keys.
5. From this folder, link the new project with `firebase use --add`.
6. Build, then deploy rules and hosting:

```bash
npm run build
firebase deploy --only firestore:rules,hosting
```

## GitHub

The code lives at [github.com/RoboJock/harbor](https://github.com/RoboJock/harbor).
