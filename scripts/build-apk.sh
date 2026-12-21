#!/usr/bin/env bash
set -euo pipefail
umask 077

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

SDK_DIR="${ANDROID_HOME:-/opt/android-sdk}"
BUILD_TOOLS="$SDK_DIR/build-tools/35.0.0"

echo "==> 1. Bundling offline web assets..."
node scripts/build-web.mjs

echo "==> 2. Generating Android launcher icons..."
python3 scripts/generate-icons.py

echo "==> 3. Configuring android/local.properties..."
if [ ! -f android/local.properties ]; then
  echo "sdk.dir=$SDK_DIR" > android/local.properties
fi

echo "==> 4. Ensuring release signing keystore..."
mkdir -p android/keystore
KS_PATH="android/keystore/doodle-party-release.jks"
SIGNING_PROPS="android/signing.properties"
if [[ -n "${ANDROID_KEYSTORE_PATH:-}" ]]; then
  test -f "$ANDROID_KEYSTORE_PATH" || { echo "Missing ANDROID_KEYSTORE_PATH" >&2; exit 1; }
elif [[ -f "$SIGNING_PROPS" ]]; then
  echo "Using existing android/signing.properties"
elif [[ -e "$KS_PATH" ]]; then
  echo "Keystore exists. Restore its signing.properties before building." >&2
  exit 1
else
  KEY_ALIAS="${ANDROID_KEYSTORE_ALIAS:-doodleparty}"
  KEY_PASS="${ANDROID_KEYSTORE_PASSWORD:-$(python3 -c 'import secrets; print(secrets.token_hex(24))')}"
  echo "Creating a new signing identity. Back up $KS_PATH and $SIGNING_PROPS privately."
  KEY_PASS="$KEY_PASS" keytool -genkeypair -noprompt \
    -keystore "$KS_PATH" \
    -alias "$KEY_ALIAS" \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass:env KEY_PASS -keypass:env KEY_PASS \
    -dname "CN=Doodle Party, OU=Kids Games, O=Dacronje, C=SE"
  cat > "$SIGNING_PROPS" <<EOF
storeFile=keystore/doodle-party-release.jks
storePassword=${KEY_PASS}
keyAlias=${KEY_ALIAS}
keyPassword=${KEY_PASS}
EOF
fi

echo "==> 5. Building signed release APK via Gradle..."
gradle -p android assembleRelease --no-daemon "$@"

mkdir -p dist
APK_SRC="android/app/build/outputs/apk/release/app-release.apk"
APK_OUT="dist/kids-pictionary-s9.apk"
if [[ ! -f "$APK_SRC" || "$APK_SRC" -ot android/app/build/outputs/apk/release/app-release-unsigned.apk ]]; then
  echo "Missing signed APK. Check signing credentials." >&2
  exit 1
fi
cp "$APK_SRC" "$APK_OUT"

echo "==> 6. Verifying APK signature..."
"$BUILD_TOOLS/apksigner" verify --verbose --print-certs "$APK_OUT"

echo "==> 7. Dumping APK badging..."
"$BUILD_TOOLS/aapt2" dump badging "$APK_OUT"

echo "==> DONE: $APK_OUT ($(du -h "$APK_OUT" | cut -f1))"
