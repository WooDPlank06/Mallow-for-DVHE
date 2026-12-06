#!/bin/bash
# Gets the Firefox build signed by Mozilla (free, unlisted: not shown on addons.mozilla.org), so Firefox and Zen can
# install it permanently and update it by themselves from this repository.
#   tools/sign-firefox.sh [FOLDER]      (default FOLDER: ~/Downloads, where Mallow-for-DVHE.zip is)
# Once: create API keys at https://addons.mozilla.org/developers/addon/api/key/ and put them in your environment:
#   export AMO_JWT_ISSUER=user:12345:67   AMO_JWT_SECRET=…
# Needs Node.js (for npx web-ext). Writes Mallow-for-DVHE-firefox-signed.xpi next to the zip; then run
# tools/release.sh, which publishes it and updates firefox-updates.json.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"; dir="${1:-$HOME/Downloads}"
die() { echo "sign-firefox: $*" >&2; exit 1; }
[ -n "${AMO_JWT_ISSUER:-}" ] && [ -n "${AMO_JWT_SECRET:-}" ] || die "set AMO_JWT_ISSUER and AMO_JWT_SECRET (see the top of this file)"
zip="$dir/Mallow-for-DVHE.zip"; [ -f "$zip" ] || die "no Mallow-for-DVHE.zip in $dir"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
unzip -q "$zip" -d "$tmp/z"; z="$tmp/z/Mallow-for-DVHE-firefox.zip"
openssl base64 -d -A -in "$z.sig" -out "$tmp/sig"
openssl dgst -sha256 -verify "$here/tools/update-key.pub.pem" -signature "$tmp/sig" "$z" >/dev/null || die "the Firefox build's signature doesn't match"
unzip -q "$z" -d "$tmp/ext"
# Mozilla asks for the readable source when the code is minified: the repository's extension/ folder
(cd "$here" && git archive --format=zip -o "$tmp/source.zip" HEAD extension)
npx --yes web-ext sign --channel=unlisted --source-dir "$tmp/ext" --artifacts-dir "$tmp/out" --upload-source-code "$tmp/source.zip" \
  --api-key "$AMO_JWT_ISSUER" --api-secret "$AMO_JWT_SECRET"
x=$(ls "$tmp/out"/*.xpi | head -n 1); [ -f "$x" ] || die "Mozilla didn't return a signed file"
cp "$x" "$dir/Mallow-for-DVHE-firefox-signed.xpi"
echo "Signed: $dir/Mallow-for-DVHE-firefox-signed.xpi. Now run tools/release.sh."
