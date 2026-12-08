# ToOwnSpace

ToOwnSpace is a collaborative, game-like Grade 9 English literature learning app built with React and Vite.

## Run locally

1. Install dependencies with `npm install`.
2. Run `npm run dev`.

## Open the web app on a phone

For a quick mobile preview, connect the phone and development computer to the same trusted Wi-Fi network. From the project folder run:

```powershell
npm run dev:mobile
```

On Windows, run `ipconfig` in another PowerShell window and find the computer's IPv4 address under the active Wi-Fi adapter. On the phone, open `http://<computer-ip>:5175` in a browser (for example, `http://192.168.1.25:5175`). If Windows Firewall asks, allow Node.js on private networks only. Keep the dev server running while using the app, and stop it with Ctrl+C when finished. Do not expose the development server on a public or untrusted network.

The site layout adapts to phone screens. However, browser-based account creation and sign-in require a secure browser context for password hashing; a plain HTTP LAN address may not provide that. For full account and quest functionality on Android without setting up HTTPS, open the [`android/`](./android) project in Android Studio and run its `app` configuration on a device or emulator.

## Android app

The native Android companion project is in [`android/`](./android). Open that folder in Android Studio, let Gradle sync, then run the `app` configuration on an emulator or Android device. The app supports Android 8.0 (API 26) and newer; the first sync may download the Android Gradle Plugin and Jetpack Compose dependencies.

The mobile app includes local sign-in and account creation, the literature quest library, quizzes, creator-owned quest and question editing, study rooms, and the friends screen. Accounts and quests are stored on the device and do not sync with the web app or other devices. Passwords are stored as salted PBKDF2 hashes; this local demo is not a substitute for server-backed authentication.

## Local accounts

Create an account with your name, email, and any non-empty password, then sign in later with the same email and password. Accounts are stored only in this browser on this device; they are not shared between devices or users and can be removed by clearing this browser's site data. Passwords are salted and hashed in the browser, but this local demo is not a substitute for production server-backed authentication.

## Quests

The Quests tab opens a topic library with separate question sets for literary elements, literary devices, and mythos. Learners can create a quest and add questions to their own quests. Only the account that created a quest can manage or delete it. Quests are stored in this browser and are not shared or protected by a server-side administrator role.

## Deploy to Vercel

This project is ready for Vercel as a Vite single-page application.

### Vercel dashboard

1. Import this repository.
2. Set **Root Directory** to `ToOwnSpace-Front`.
3. Vercel should detect Vite automatically.
4. Use `npm run build` as the build command and `dist` as the output directory.
5. Deploy. The included `vercel.json` keeps SPA routes working by rewriting paths to `index.html`.

### Vercel CLI

```powershell
npm install --global vercel
cd ToOwnSpace-Front
vercel
vercel --prod
```

The app is deployed with HTTPS, so browser password hashing and secure browser APIs are available. Authentication and app data remain local to the browser with `localStorage`; Vercel does not provide a shared database or server-side authentication.
