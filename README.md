# VTCC (Expo)

## Run on your phone (Expo Go)

1. Install Node.js (LTS) on your computer.
2. Install dependencies:
   - `npm install`
3. Start Expo (clean cache):
   - `npx expo start -c`
4. Open **Expo Go** on your phone and scan the QR code.

If you see a red screen, update Expo Go to the latest version first.

## Share test builds (Android + iPhone)

Expo Go is great for early UI checks, but for a “flawless” experience you’ll usually want **EAS builds**.

### One-time setup

1. Install EAS CLI:
   - `npm i -g eas-cli`
2. Login:
   - `eas login`
3. Configure the project:
   - `eas build:configure`

### Android

- Share an installable APK with testers:
  - `eas build -p android --profile preview`
- Build a Play Store AAB:
  - `eas build -p android --profile production`

### iOS (iPhone)

Apple requires TestFlight/App Store for installs on real iPhones (unless you do local Xcode/device provisioning).

- Build for TestFlight/App Store:
  - `eas build -p ios --profile production`

After the build finishes, EAS gives you a link you can share with testers (Android), or you upload to TestFlight (iOS).

