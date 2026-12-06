#!/bin/bash
# Publishes a new version of Mallow for DVHE on GitHub, then points the update check and Homebrew to it.
#   tools/release.sh [FOLDER]
# FOLDER holds the files of the new version (default: ~/Downloads):
#   Mallow-for-DVHE.zip                         (required; its builds are signed)
#   Better-Portal-DVHE-Overkill-Kibble-Defense*.bpkibble (optional: the game files)
#   Mallow-for-DVHE-firefox-signed.xpi          (optional: made by tools/sign-firefox.sh)
#   release-notes.md / release-notes.fr.md               (optional: what's new)
# Needs: git, the GitHub CLI (`brew install gh`, then `gh auth login`), unzip, openssl. The homebrew tap repository
# (homebrew-better-portal) must be cloned next to this one.
set -euo pipefail
OWNER=WooDPlank06; REPO=better-portal-dvhe; TAP=homebrew-better-portal
here="$(cd "$(dirname "$0")/.." && pwd)"; tap="$(dirname "$here")/$TAP"
dir="${1:-$HOME/Downloads}"
die() { echo "release: $*" >&2; exit 1; }
command -v gh >/dev/null || die "the GitHub CLI is missing: brew install gh, then gh auth login"
gh auth status >/dev/null 2>&1 || die "log in first: gh auth login"
[ -d "$tap/.git" ] || die "clone the tap next to this repository: git clone https://github.com/$OWNER/$TAP \"$tap\""
zip="$dir/Mallow-for-DVHE.zip"; [ -f "$zip" ] || die "no Mallow-for-DVHE.zip in $dir"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
unzip -q "$zip" -d "$tmp/z"
# the same check the updaters and Homebrew make: only signed, official builds are published
for b in chrome firefox; do
  z="$tmp/z/Mallow-for-DVHE-$b.zip"; [ -f "$z" ] && [ -f "$z.sig" ] || die "the $b build or its signature is missing"
  openssl base64 -d -A -in "$z.sig" -out "$tmp/$b.sig"
  openssl dgst -sha256 -verify "$here/tools/update-key.pub.pem" -signature "$tmp/$b.sig" "$z" >/dev/null || die "the $b build's signature doesn't match"
done
ver=$(unzip -p "$tmp/z/Mallow-for-DVHE-chrome.zip" manifest.json | sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' | head -n 1)
[[ "$ver" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || die "couldn't read the version"
gh release view "v$ver" -R "$OWNER/$REPO" >/dev/null 2>&1 && die "v$ver is already published"
echo "Publishing version $ver…"
files=("$zip"); for f in "$dir"/Better-Portal-DVHE-Overkill-Kibble-Defense*.bpkibble "$dir"/Mallow-for-DVHE-The-Unwritten*.bpgame "$dir"/Mallow-for-DVHE-firefox-signed.xpi; do [ -f "$f" ] && files+=("$f"); done
notes="$dir/release-notes.md"; [ -f "$notes" ] || { echo "Version $ver." > "$tmp/notes.md"; notes="$tmp/notes.md"; }
gh release create "v$ver" -R "$OWNER/$REPO" --title "Mallow for DVHE $ver" --notes-file "$notes" "${files[@]}"
base="https://github.com/$OWNER/$REPO/releases/download/v$ver"
sha=$(shasum -a 256 "$zip" | cut -d' ' -f1)
first_line() { [ -f "$1" ] && sed -n '/[^[:space:]]/{s/^[#*-] *//;p;q;}' "$1" | cut -c1-300 | sed 's/\\/\\\\/g; s/"/\\"/g' || true; }
xpi=""; [ -f "$dir/Mallow-for-DVHE-firefox-signed.xpi" ] && xpi="$base/Mallow-for-DVHE-firefox-signed.xpi"
# what the extension reads once a week (or when you press Check now)
cat > "$here/latest.json" <<EOF
{
  "version": "$ver",
  "published": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "notes": "$(first_line "$dir/release-notes.md")",
  "notes_fr": "$(first_line "$dir/release-notes.fr.md")",
  "zip": "$base/Mallow-for-DVHE.zip",
  "sha256": "$sha",
  "xpi": "$xpi",
  "page": "https://github.com/$OWNER/$REPO/releases/tag/v$ver"
}
EOF
# Firefox's own update file (only for the Mozilla-signed version)
if [ -n "$xpi" ]; then
  xsha=$(shasum -a 256 "$dir/Mallow-for-DVHE-firefox-signed.xpi" | cut -d' ' -f1)
  cat > "$here/firefox-updates.json" <<EOF
{ "addons": { "fellowship-portal@local": { "updates": [ { "version": "$ver", "update_link": "$xpi", "update_hash": "sha256:$xsha" } ] } } }
EOF
fi
git -C "$here" add latest.json firefox-updates.json 2>/dev/null || git -C "$here" add latest.json
git -C "$here" diff --cached --quiet || git -C "$here" commit -qm "Version $ver"
git -C "$here" push -q
# Homebrew: new address and checksum
f="$tap/Formula/better-portal-dvhe.rb"
sed -i.bak -e "s|releases/download/v[0-9.]*/|releases/download/v$ver/|" -e "s|^  version \".*\"|  version \"$ver\"|" -e "s|^  sha256 \".*\"|  sha256 \"$sha\"|" "$f" && rm -f "$f.bak"
git -C "$tap" add Formula/better-portal-dvhe.rb
git -C "$tap" diff --cached --quiet || git -C "$tap" commit -qm "better-portal-dvhe $ver"
git -C "$tap" push -q
echo "Done: version $ver is on GitHub. Extensions see it within a week (or right away with Check now); Homebrew users get it with 'better-portal-dvhe update' (or automatically)."
