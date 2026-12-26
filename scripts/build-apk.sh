#!/usr/bin/env bash
# Builds a release APK of apps/mobile (with share support), signed with your own key.
# Uses the "preview" addresses in apps/mobile/eas.json.
#
# The signing key lives outside the repo. Back that folder up: without the same key,
# phones refuse to update the installed app.
#
# Usage: ./scripts/build-apk.sh
set -euo pipefail
umask 077

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MOBILE="$ROOT/apps/mobile"
KEY_DIR="${CATCHUP_KEY_DIR:-$HOME/.catchup-signing}"
KEYSTORE="$KEY_DIR/catchup-release.jks"
PASS_FILE="$KEY_DIR/password.txt"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
export NODE_ENV=production

for name in EXPO_PUBLIC_API_BASE_URL EXPO_PUBLIC_WEB_URL; do
  value="$(node -p "require('$MOBILE/eas.json').build.preview.env.$name ?? ''")"
  [[ "$value" =~ ^https:// ]] || { echo "$name in eas.json must start with https://" >&2; exit 1; }
  export "$name=$value"
done

if [ ! -f "$KEYSTORE" ]; then
  mkdir -p "$KEY_DIR"
  openssl rand -hex 24 > "$PASS_FILE"
  keytool -genkeypair -keystore "$KEYSTORE" -storetype PKCS12 -alias catchup \
    -keyalg RSA -keysize 4096 -validity 10000 -dname "CN=Catchup" \
    -storepass:file "$PASS_FILE"
  echo "Created a signing key in $KEY_DIR. Back this folder up."
fi

cd "$MOBILE"
# Applies app.json (icon, version, permissions) to the generated Android project.
CI=1 npx expo prebuild --platform android --no-install
# Phones, plus x86_64 so the same APK can be tested on an emulator.
(cd android && ./gradlew :app:assembleRelease -PreactNativeArchitectures=armeabi-v7a,arm64-v8a,x86_64)

TOOLS="$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)"
VERSION="$(node -p "require('$MOBILE/app.json').expo.version")"
APK="$ROOT/dist/catchup-$VERSION.apk"
mkdir -p "$ROOT/dist"
# Gradle signs with the public debug key; replace that signature with yours.
"$TOOLS/apksigner" sign --ks "$KEYSTORE" --ks-key-alias catchup --ks-pass "file:$PASS_FILE" \
  --out "$APK" android/app/build/outputs/apk/release/app-release.apk
"$TOOLS/apksigner" verify "$APK"
chmod 644 "$APK"
echo "Ready: $APK"
