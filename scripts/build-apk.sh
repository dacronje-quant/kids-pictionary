#!/usr/bin/env bash
# Builds both apps: Doodle Party and Doodle Party Play.
#
# With the release key, dist/ gets two signed APKs and SHA256SUMS.
# Without it, dist/unsigned/ gets unsigned APKs. This script never creates a signing key,
# because an APK signed with a new key cannot update the game on a tablet that already has it.
set -euo pipefail
umask 077
cd "$(dirname "${BASH_SOURCE[0]}")/.."

SDK_DIR="${ANDROID_HOME:-/opt/android-sdk}"
TOOLS="$SDK_DIR/build-tools/36.0.0"
VERSION="$(sed -n 's/^ *versionName = "\(.*\)"$/\1/p' android/app/build.gradle.kts)"
OUT="android/app/build/outputs/apk"

node scripts/build-web.mjs
[[ -f android/local.properties ]] || echo "sdk.dir=$SDK_DIR" > android/local.properties

if [[ -n "${ANDROID_KEYSTORE_PATH:-}" && ! -f "$ANDROID_KEYSTORE_PATH" ]]; then
  echo "ANDROID_KEYSTORE_PATH does not point to a file." >&2
  exit 1
fi

rm -rf "$OUT"
gradle -p android assembleRelease --no-daemon "$@"
mkdir -p dist

if [[ -f "$OUT/standard/release/app-standard-release-unsigned.apk" ]]; then
  mkdir -p dist/unsigned
  cp "$OUT/standard/release/app-standard-release-unsigned.apk" "dist/unsigned/Doodle-Party-v$VERSION-unsigned.apk"
  cp "$OUT/play/release/app-play-release-unsigned.apk" "dist/unsigned/Doodle-Party-Play-v$VERSION-unsigned.apk"
  echo "No release key found, so these APKs are UNSIGNED and cannot be installed yet: dist/unsigned/"
  echo "See 'Signing updates' in README.md."
  exit 0
fi

cp "$OUT/standard/release/app-standard-release.apk" "dist/Doodle-Party-v$VERSION.apk"
cp "$OUT/play/release/app-play-release.apk" "dist/Doodle-Party-Play-v$VERSION.apk"
(cd dist && sha256sum "Doodle-Party-v$VERSION.apk" "Doodle-Party-Play-v$VERSION.apk" > SHA256SUMS)
scripts/check-release.sh dist
