# 🚀 Quick Build & Upload - 5 Minutes

## ⚡ Fast Track to Play Store

### **Step 1: Prepare (1 min)**
```bash
cd C:\My Data\Workspace\Ledger\mobile_app
flutter clean
flutter pub get
```

### **Step 2: Build AAB (3-5 min)**
```bash
flutter build appbundle --release
```

✅ **Build succeeds?** You'll see:
```
✓ Built build/app/outputs/bundle/release/app-release.aab
```

❌ **Build fails?** Run with verbose:
```bash
flutter build appbundle --release --verbose
```

### **Step 3: Verify Output (1 min)**
```bash
# Check if AAB was created:
dir "C:\My Data\Workspace\Ledger\mobile_app\build\app\outputs\bundle\release\"

# You should see: app-release.aab (15-30 MB)
```

### **Step 4: Upload to Play Store**

1. Go to: https://play.google.com/console
2. Select your app
3. Go to: **Internal testing** → **Releases**
4. Click: **Create new release**
5. Upload: `app-release.aab`
6. Add release notes
7. Click: **Review release**
8. Click: **Start rollout to Internal testing**

---

## 📌 Key Info

| Item | Value |
|------|-------|
| **App Version** | 1.0.4+4 |
| **Build Type** | AAB (Android App Bundle) |
| **Target SDK** | 36 |
| **Min SDK** | 24 |
| **Output Location** | `mobile_app/build/app/outputs/bundle/release/app-release.aab` |
| **Build Time** | 3-5 minutes |
| **File Size** | 15-30 MB |
| **Signing** | Automatic (uses key.properties) |

---

## 🎯 Minimal Release Notes

```
Version 1.0.4

✨ New:
- Attendance filtering by salary type (Daily/Monthly)
- Employee count display

🔧 Fixes:
- Login security improved
- Attendance records filtering
```

---

## ⚠️ Common Issues

| Issue | Solution |
|-------|----------|
| **"Could not find key.properties"** | Ensure `android/key.properties` exists with signing info |
| **"Certificate expired"** | Contact app dev to regenerate keystore |
| **"Build too slow"** | First build is slow (3-5 min). Subsequent builds are faster |
| **"Build fails with Gradle error"** | Run `flutter doctor` and `flutter clean` |

---

## ✅ You're Ready!

Your app is fully configured and ready to upload. The build process is automated and straightforward.

**Estimated time to Live:** 
- Build: 3-5 minutes
- Upload: 1 minute  
- Review: 2-4 hours (Play Store automated review)
- **Total: ~4-5 hours** ✅

---

**Questions?** See: [PLAYSTORE_BUILD_GUIDE.md](PLAYSTORE_BUILD_GUIDE.md)
