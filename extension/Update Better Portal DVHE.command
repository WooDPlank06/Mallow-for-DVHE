#!/bin/bash
# Mallow for DVHE updater (Mac): installs the newest Mallow-for-DVHE.zip (Better-Portal-DVHE-Alpha.zip before 2.0) (or one of the builds inside it) from Downloads into this folder.
here="$(cd "$(dirname "$0")" && pwd)"
# The whole script is one block, read in full before it runs: the update replaces this very file, and bash would
# otherwise go on reading the new file from the middle.
{
stop() { echo; echo "$1"; read -r -p "Press Enter to close" _; exit 1; }
echo "Mallow for DVHE updater"
[ -f "$here/manifest.json" ] || stop "This script has to stay inside the extension folder (next to manifest.json)."
# the all-in-one Mallow-for-DVHE.zip, or Better-Portal-DVHE-Alpha.zip before 2.0 (its builds are signed; single builds and older zips are refused below)
if grep -q '"gecko"' "$here/manifest.json"; then ff=1; else ff=0; fi
# from 2.0.1 the download only has the Chromium build: Firefox and Zen get Mallow from addons.mozilla.org
[ $ff = 1 ] && [ -z "$(ls "$HOME"/Downloads/*firefox*.zip 2>/dev/null)" ] && stop "Firefox and Zen now get Mallow for DVHE from addons.mozilla.org, which installs it for good and updates it by itself: https://addons.mozilla.org/firefox/addon/mallow-for-dvhe/"
# only Mallow-for-DVHE*.zip and Better-Portal-DVHE-Alpha*.zip files: other zips (e.g. Better-Portal-DVHE-App.zip from another project) are ignored
pick() { for f in $(ls -t "$HOME"/Downloads/Mallow*for*DVHE*.zip "$HOME"/Downloads/Better*Portal*DVHE*Alpha*.zip 2>/dev/null | tr '\n' '\t'); do
  n=$(basename "$f")
  if [ $ff = 1 ]; then case "$n" in *firefox*) echo "$f"; return;; *chrome*|Better-Portal-DVHE-[0-9]*|Mallow-for-DVHE-[0-9]*) ;; *) echo "$f"; return;; esac
  else case "$n" in *firefox*) ;; *) echo "$f"; return;; esac; fi
done; }
IFS=$'\t'; zip=$(pick); unset IFS
[ -n "$zip" ] || stop "No Mallow-for-DVHE.zip found in Downloads. Download the new version first, then run this again."
# Only official builds are installed: each build inside the zip has a signature (.sig) made
# with the developer's private key; this public key checks it before anything is copied.
PUB='-----BEGIN PUBLIC KEY-----
MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEA+lRo6vJD4mWf9RjwTMf0
Sm2lqYNHaKZUtO0vgE1SAU1FfeYH1pHmSJj1DWWma2NmfsgKeBEZ3CtvpQ1jGfEt
NZnU55qsixt/1HpH8eHd6YRjxee54wbK+ojtLpay2moIRE/h2VFwyYytNP9be/l4
M7uEfImTUCDHh6HICx528Cv6T/q6LJpRP8miWfiirxGpT0W3ehRVTjkJUjClvUf7
Yz+3sUgez1W2s6MRW/IUZFKykuQs0kA2+xcITaW/tfHgwQLY4h/ENc0NHOCWnozz
EqCOAxyfkUZVHYx8XaNuChphqsFgaKTcM3nN0pD+PKdA1W8S6AuRKsZfmsKxLPfz
Nd6K2OF3m4UlauZn4g4eUrHyNqXxn3GCH3FzUuU+z80B0fFgIDhOA7LhR/XlQLLv
dgttiU7ySHbjwJ90f4cPqROjxhO91hugrufu01S5vW6TqAsnWrSk3Idq8PmjYDQE
n8YbUwt6eZ8WGnA71ynV1NSzO6Ri+/mw8loC0CYLcT0JAgMBAAE=
-----END PUBLIC KEY-----'
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
unzip -q -o "$zip" -d "$tmp" || stop "Couldn't unzip $(basename "$zip")."
if [ $ff = 1 ]; then inner=$(find "$tmp" -maxdepth 2 -name '*firefox*.zip' | head -n 1); else inner=$(find "$tmp" -maxdepth 2 -name '*.zip' ! -name '*firefox*' | head -n 1); fi
[ -n "$inner" ] || stop "$(basename "$zip") isn't the official Mallow-for-DVHE.zip (no build for your browser inside). Download it again."
[ -f "$inner.sig" ] || stop "$(basename "$zip") isn't signed, so it can't be checked. Only official versions are installed: download Mallow-for-DVHE.zip from the developer."
printf '%s\n' "$PUB" > "$tmp/pub.pem"
openssl base64 -d -A -in "$inner.sig" -out "$tmp/sig.bin" 2>/dev/null || stop "The signature couldn't be read."
openssl dgst -sha256 -verify "$tmp/pub.pem" -signature "$tmp/sig.bin" "$inner" >/dev/null 2>&1 || stop "The signature of $(basename "$zip") doesn't match: it isn't an official build or it was changed. Nothing was installed."
echo "Signature checked: official build."
unzip -q -o "$inner" -d "$tmp/build" || stop "Couldn't unzip the build."
man=$(find "$tmp/build" -name manifest.json | awk '{ print length, $0 }' | sort -n | head -n 1 | cut -d' ' -f2-)
if [ -z "$man" ] || ! grep -qE '"name": *"(Mallow for|Better Portal) DVHE' "$man"; then stop "$(basename "$zip") isn't a version of Mallow for DVHE."; fi
ver=$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' "$man" | head -n 1)
echo "Installing version $ver from $(basename "$zip")..."
src=$(dirname "$man")
# copy only the kinds of files an update contains
(cd "$src" && find . -type f) | while IFS= read -r f; do
  case "$f" in *.js|*.json|*.html|*.css|*.md|*.txt|*.cmd|*.ps1|*.command|*.png|*.svg|*.ico|*.woff|*.woff2) ;; *) echo "Skipped unexpected file: $f"; continue;; esac
  mkdir -p "$here/$(dirname "$f")" && cp "$src/$f" "$here/$f"
done
chmod +x "$here"/*.command 2>/dev/null
# macOS marks files that came from the internet ("quarantine") and asks for approval in System Settings each time
# one of them is run. The extension's folder is now a known, signature-checked copy: clear that mark so its scripts
# run normally.
xattr -dr com.apple.quarantine "$here" 2>/dev/null
# A launcher in Downloads, next to where the zip lands, written here on the Mac (so it never carries the mark):
# next time, download the zip and double-click it. It runs this script from the extension's folder.
# (1.64.2 put it on the Desktop: that one is removed, if it's still ours.)
old="$HOME/Desktop/Update Better Portal DVHE.command"
[ -f "$old" ] && grep -q '^# Better Portal DVHE: runs the updater kept in the extension folder' "$old" && rm -f "$old"
desk="$HOME/Downloads/Update Better Portal DVHE.command"
{ printf '#!/bin/bash\n# Better Portal DVHE: runs the updater kept in the extension folder\n'
  printf 's=%q\n' "$here/Update Better Portal DVHE.command"
  printf '[ -f "$s" ] || { echo "The extension folder moved or was deleted. Run Update Better Portal DVHE.command from the extension folder once to fix this launcher."; read -r -p "Press Enter to close" _; exit 1; }\n'
  printf 'exec /bin/bash "$s"\n'; } > "$desk.tmp" && mv -f "$desk.tmp" "$desk" && chmod +x "$desk" && xattr -d com.apple.quarantine "$desk" 2>/dev/null
[ -x "$desk" ] && echo "Next time: download the zip, then double-click “Update Better Portal DVHE” in your Downloads (no security prompt)."
echo
echo "Done: version $ver is installed. The extension restarts by itself within a few seconds when the portal is open."
[ -d "$HOME/Better Portal DVHE Safari" ] && echo "Using Safari? Run 'Make Safari app.command' again to rebuild the Safari app with this version."
sleep 4
exit 0
}
