# 🚀 BrickBook Flutter - Play Store Build & Upload Guide

## ✅ Build Configuration Status

Your Flutter project is **properly configured** for Play Store:
- ✅ Signing keystore configured (uses environment variable `BRICKBOOK_SIGNING_PROPERTIES` or `key.properties`)
- ✅ Namespace: `in.brickbook`
- ✅ Application ID: `brickbook.in`
- ✅ Minimum SDK: 24
- ✅ Target SDK: 36
- ✅ Version: 1.0.4+4

---

## 📋 Pre-Build Checklist

Before building, verify:

- [ ] You have Flutter installed and updated: `flutter doctor`
- [ ] You have your keystore file: `upload-keystore.jks`
- [ ] You have `key.properties` file with signing credentials
- [ ] Android SDK is installed and configured
- [ ] Internet connection for downloading dependencies

---

## 🔑 Keystore Setup (If Not Already Done)

**Check if key.properties exists:**
```bash
cd C:\My Data\Workspace\Ledger\mobile_app\android
ls -la | grep key.properties
```

If `key.properties` exists, it should contain:
```properties
storeFile=../../upload-keystore.jks
storePassword=YOUR_STORE_PASSWORD
keyAlias=upload
keyPassword=YOUR_KEY_PASSWORD
```

If you need to create it, ask your team for the keystore credentials.

---

## 🏗️ Build Steps

### Step 1: Clean and Get Dependencies
```bash
cd C:\My Data\Workspace\Ledger\mobile_app
flutter clean
flutter pub get
```

**Expected Output:**
```
Running "flutter pub get" in mobile_app...
Getting packages...
+1 -1   (some packages updated)
Running "flutter pub get" in mobile_app... 2.3s
```

### Step 2: Build Release AAB (Android App Bundle)

**Option A: With key.properties in android/ folder**
```bash
flutter build appbundle --release
```

**Option B: If key.properties is in a different location**
Set environment variable and build:
```bash
set BRICKBOOK_SIGNING_PROPERTIES=C:\path\to\key.properties
flutter build appbundle --release
```

**Option C: Manual signing (if automatic fails)**
```bash
flutter build appbundle --release --verbose
```

**Expected Output:**
```
✓ Built build/app/outputs/bundle/release/app-release.aab (25.3 MB)
Built in 5 minutes...
```

---

## 📂 Build Output Location

After successful build, your AAB file will be at:
```
C:\My Data\Workspace\Ledger\mobile_app\build\app\outputs\bundle\release\app-release.aab
```

**File size:** Typically 15-30 MB

---

## 🚀 Upload to Google Play Store

### Prerequisites:
1. Google Play Developer Account (one-time $25 fee)
2. App bundle signed with the same keystore
3. App details configured in Play Console

### Upload Steps:

1. **Go to Google Play Console:**
   - Visit: https://play.google.com/console
   - Sign in with your Google account

2. **Select Your App:**
   - Click on **BrickBook** (or create if first time)
   - Go to **Internal testing** → **Releases** (for first test)

3. **Create Release:**
   - Click **Create new release**
   - Upload your AAB file: `app-release.aab`
   - Add release notes (what changed in this version)
   - Review and confirm

4. **Internal Testing Track (Recommended First):**
   - Start with Internal Testing for QA team
   - Add testers' email addresses
   - They'll get a link to test on Android devices

5. **Closed Testing Track (Beta):**
   - After internal testing passes
   - Invite beta testers
   - Gather feedback before public release

6. **Production Track:**
   - After closed testing approval
   - Makes app available to all users

---

## 📱 Testing Your Build

### Before Uploading, Test Locally:

**Option 1: Test on Android Device**
```bash
flutter install -d <device_id>
# Replace <device_id> with your device ID from: flutter devices
```

**Option 2: Test APK First (Faster)**
```bash
flutter build apk --release
# APK will be at: build/app/outputs/apk/release/app-release.apk
# Transfer to Android device and install
```

---

## 🔍 Troubleshooting

### Issue: "Could not find key.properties"
**Solution:** 
```bash
cd C:\My Data\Workspace\Ledger\mobile_app\android
# Create key.properties or verify path is correct
```

### Issue: "Certificate is expired"
**Solution:** Keystore certificate might be expired. Contact app developer.

### Issue: "Build failed: Gradle error"
**Solution:** Run with verbose output:
```bash
flutter build appbundle --release --verbose
```

### Issue: "AAB too large" (> 500 MB)
**Solution:** This is normal for first build. Google Play automatically optimizes with dynamic delivery.

---

## 📊 Version Management

**Current Version:** 1.0.4+4

**Version Format:** `X.Y.Z+N`
- X.Y.Z = Public version (1.0.4)
- N = Build number (4)

**For Next Builds:**
- Increment Z for bug fixes: 1.0.5+5
- Increment Y for new features: 1.1.0+6
- Increment X for major releases: 2.0.0+7

---

## 📝 Release Notes Template

When uploading to Play Store, include release notes:

```
Version 1.0.4 - Attendance Filtering & Security Improvements

✨ New Features:
- Added Daily/Monthly salary type filtering on Attendance screen
- Real-time employee count display

🔧 Bug Fixes:
- Fixed attendance data filtering
- Improved login security (prevent back button bypass)
- Fixed attendance records table filtering

🔐 Security:
- Enhanced login screen protection
- Prevented unauthorized access via back button

📱 Improvements:
- Cleaner UI without Daily/Monthly view toggle
- Better performance on attendance screen
```

---

## 📋 Submission Checklist

Before submitting to Play Store:

**App Content:**
- [ ] App title and description are correct
- [ ] Screenshots are updated with new features
- [ ] Privacy policy is provided
- [ ] Contact info is correct

**Version Details:**
- [ ] Version code is incremented (1.0.4+4)
- [ ] Release notes explain changes
- [ ] Testing complete on actual device

**Testing:**
- [ ] All features working in release build
- [ ] Login works correctly
- [ ] Attendance filtering works
- [ ] Data loads without errors
- [ ] No crashes or exceptions

**Signing:**
- [ ] AAB is signed with production keystore
- [ ] Certificate is valid and not expired
- [ ] Same keystore used for all versions

---

## 🎯 Next Steps

1. **Build the AAB:**
   ```bash
   cd mobile_app
   flutter build appbundle --release
   ```

2. **Verify build succeeded:**
   - Check if `build/app/outputs/bundle/release/app-release.aab` exists
   - File size should be 15-30 MB

3. **Go to Play Console:**
   - Create internal test release
   - Upload AAB
   - Add testers

4. **Test with testers:**
   - Share link with QA team
   - Collect feedback
   - Fix any issues found

5. **Promote to Production:**
   - After successful testing
   - Review and confirm
   - App goes live! 🎉

---

## 🔗 Useful Links

- **Google Play Console:** https://play.google.com/console
- **Flutter Build Docs:** https://flutter.dev/docs/deployment/android
- **Play Store Policies:** https://play.google.com/about/developer-content-policy/
- **App Review Guidelines:** https://support.google.com/googleplay/android-developer/answer/9859455

---

## 📞 Support

If you encounter issues:

1. Check **Troubleshooting** section above
2. Run: `flutter doctor` to verify setup
3. Run: `flutter build appbundle --release --verbose` for detailed logs
4. Check Android Studio's Build window for errors

---

## ✅ You're Ready!

Your app is configured and ready for Play Store. Follow the build steps above, and your BrickBook app will be available to users in the Play Store! 🚀

**Current Status:**
- ✅ Code is updated (1.0.4)
- ✅ Signing is configured
- ✅ Ready to build and upload

**Happy Publishing! 🎉**
