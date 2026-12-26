#!/usr/bin/env bash
# Builds the upload folders for MonsterASP.NET (IIS): API, web app and database SQL.
#
# Usage: ./scripts/package-release.sh https://api.yourdomain.com
set -euo pipefail

API_URL="${1:-}"
if [[ ! "$API_URL" =~ ^https?://[A-Za-z0-9.-]+(:[0-9]+)?$ ]]; then
  echo "Usage: $0 https://api.yourdomain.com   (no path or trailing slash)" >&2
  exit 1
fi

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="$ROOT/dist/release"
rm -rf "$OUT"
mkdir -p "$OUT/web"

# API and web share no build files, so build them at the same time.
(
  cd "$ROOT/apps/api"
  dotnet publish api.csproj -c Release -o "$OUT/api"
  dotnet ef migrations script --configuration Release --no-build -o "$OUT/database.sql"
  # Drop the invisible byte-order mark, which breaks SQL pasted into a web tool.
  LC_ALL=C sed -i.bak $'1s/^\xef\xbb\xbf//' "$OUT/database.sql" && rm "$OUT/database.sql.bak"
) &
API_BUILD=$!
(cd "$ROOT" && STANDALONE=1 npm run web:build) || { wait "$API_BUILD" || true; exit 1; }
wait "$API_BUILD"

WEB="$ROOT/apps/web"
cp -R "$WEB/.next/standalone/." "$OUT/web/"
cp -R "$WEB/.next/static" "$OUT/web/apps/web/.next/static"
if [ -d "$WEB/public" ]; then cp -R "$WEB/public" "$OUT/web/apps/web/public"; fi
# Image library built for this computer, not Windows; the app doesn't use next/image.
rm -rf "$OUT/web/node_modules/@img" "$OUT/web/node_modules/sharp"

# The memory flags keep Node near 200 MB under load; free hosting allows 256 MB.
cat > "$OUT/web/web.config" <<XML
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <handlers>
      <add name="httpPlatformHandler" path="*" verb="*" modules="httpPlatformHandler" resourceType="Unspecified" />
    </handlers>
    <httpPlatform processPath="node" arguments="--max-old-space-size=128 --max-semi-space-size=2 .\\apps\\web\\server.js" startupTimeLimit="20">
      <environmentVariables>
        <environmentVariable name="PORT" value="%HTTP_PLATFORM_PORT%" />
        <environmentVariable name="NODE_ENV" value="production" />
        <environmentVariable name="API_BASE_URL" value="$API_URL" />
      </environmentVariables>
    </httpPlatform>
  </system.webServer>
</configuration>
XML

echo "Ready in $OUT: api/, web/ and database.sql"
