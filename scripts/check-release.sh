#!/usr/bin/env bash
# Checks a folder with the two signed APKs and SHA256SUMS before anything is published.
# Prints the version on the last line.
set -euo pipefail
DIR="$(cd "${1:?Usage: check-release.sh FOLDER}" && pwd)"
cd "$(dirname "${BASH_SOURCE[0]}")/.."
TOOLS="${ANDROID_HOME:?Set ANDROID_HOME}/build-tools/36.0.0"
fail() { echo "Release check failed: $*" >&2; exit 1; }

(cd "$DIR" && sha256sum --check --strict SHA256SUMS)
seen_version=""
for pair in "Doodle-Party-v:com.dacronje.kidspictionary" "Doodle-Party-Play-v:com.dacronje.kidspictionary.play"; do
  prefix="${pair%%:*}"; id="${pair#*:}"
  apks=("$DIR/$prefix"[0-9]*.apk)
  [[ ${#apks[@]} -eq 1 && -f "${apks[0]}" ]] || fail "expected one $prefix*.apk"
  apk="${apks[0]}"
  grep -qF "$(basename "$apk")" "$DIR/SHA256SUMS" || fail "$(basename "$apk") is not in SHA256SUMS"

  # The same certificate as every release since v1.2.0. Anything else cannot update an installed game.
  cert="$("$TOOLS/apksigner" verify --print-certs "$apk" | awk '/certificate SHA-256 digest:/ {print $NF}')"
  [[ "$cert" == "$(cat android/release-cert.sha256)" ]] || fail "$(basename "$apk") is signed with a different key ($cert)"

  badging="$("$TOOLS/aapt2" dump badging "$apk")"
  [[ "$badging" == "package: name='$id' "* ]] || fail "$(basename "$apk") has the wrong application ID"
  version="$(sed -n "1s/.*versionName='\([^']*\)'.*/\1/p" <<< "$badging")"
  code="$(sed -n "1s/.*versionCode='\([^']*\)'.*/\1/p" <<< "$badging")"
  [[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ && "$(basename "$apk")" == "$prefix$version.apk" ]] || fail "version $version does not match the file name"
  [[ "$code" -gt 5 ]] || fail "version code $code is not higher than v1.3.0"
  [[ -z "$seen_version" || "$seen_version" == "$version" ]] || fail "the two apps have different versions"
  seen_version="$version"
  grep -q "uses-permission" <<< "$badging" && fail "$(basename "$apk") asks for a permission"
  unzip -p "$apk" assets/www/index.html | cmp - android/app/src/main/assets/www/index.html || fail "$(basename "$apk") holds a different game"
  echo "OK $(basename "$apk"): $id, version $version ($code), release certificate"
done
echo "$seen_version"
