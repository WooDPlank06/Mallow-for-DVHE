#!/bin/bash
# Better Portal DVHE for Safari (Mac only). Safari can't load an extension folder directly:
# it has to be wrapped in a small Mac app. This script does that with Apple's converter (needs Xcode from the App Store).
here="$(cd "$(dirname "$0")" && pwd)"
out="$HOME/Better Portal DVHE Safari"
stop() { echo; echo "$1"; read -r -p "Press Enter to close" _; exit 1; }
echo "Better Portal DVHE: making the Safari app"
[ -f "$here/manifest.json" ] || stop "This script has to stay inside the extension folder (next to manifest.json)."
grep -q '"gecko"' "$here/manifest.json" && stop "This is the Firefox build. Use Mallow-for-DVHE-chrome.zip (inside Mallow-for-DVHE.zip) for Safari."
xcrun --find safari-web-extension-converter >/dev/null 2>&1 || stop "Xcode isn't installed (the free Xcode app from the App Store is needed, not just the command line tools). Install it, open it once, then run this again."

# copy the extension without the scripts that only make sense for the folder install
src=$(mktemp -d)/Better\ Portal\ DVHE
mkdir -p "$src"
rsync -a --exclude 'firefox' --exclude '*.command' --exclude '*.cmd' --exclude '*.ps1' --exclude 'README.md' --exclude 'README.fr.md' "$here"/ "$src"/

echo "Converting (this takes a few seconds)..."
xcrun safari-web-extension-converter "$src" --project-location "$out" --app-name "Better Portal DVHE" \
  --bundle-identifier local.betterportal.dvhe --macos-only --copy-resources --no-open --no-prompt --force >/dev/null \
  || stop "Apple's converter failed. Scroll up for its message."

proj=$(find "$out" -maxdepth 2 -name '*.xcodeproj' | head -n 1)
[ -n "$proj" ] || stop "The converter didn't make an Xcode project in $out."
scheme=$(xcodebuild -list -project "$proj" 2>/dev/null | awk '/Schemes:/{f=1;next} f&&NF{gsub(/^ +/,"");print;exit}')
echo "Building the app..."
if xcodebuild -project "$proj" -scheme "$scheme" -configuration Release -derivedDataPath "$out/build" \
     CODE_SIGN_IDENTITY="-" CODE_SIGN_STYLE=Manual DEVELOPMENT_TEAM="" build >"$out/build.log" 2>&1; then
  app=$(find "$out/build/Build/Products/Release" -maxdepth 1 -name '*.app' | head -n 1)
  mkdir -p "$HOME/Applications"
  rm -rf "$HOME/Applications/Better Portal DVHE.app"
  cp -R "$app" "$HOME/Applications/Better Portal DVHE.app"
  open "$HOME/Applications/Better Portal DVHE.app"
  echo
  echo "Done. Now in Safari:"
  echo " 1. Safari > Settings > Advanced: tick 'Show features for web developers'."
  echo " 2. Safari > Settings > Developer: tick 'Allow unsigned extensions' (Safari asks for your Mac password; Safari turns this off again each time it quits)."
  echo " 3. Safari > Settings > Extensions: tick Better Portal DVHE, then allow it on my.devinci.fr."
else
  echo
  echo "The automatic build didn't work (details in $out/build.log). Opening the project in Xcode instead:"
  echo "pick your Apple ID under Signing & Capabilities (any free account works), press the Run button, then follow the 3 Safari steps in the README."
  open "$proj"
fi
read -r -p "Press Enter to close" _
