# Mallow for DVHE

A personal, unofficial reskin of the De Vinci student portal (my.devinci.fr), as a browser extension. It isn't made or endorsed by De Vinci Higher Education.

[Version française](README.fr.md) · Full documentation: [extension/README.md](extension/README.md)

## Install

> **Firefox or Zen?** Mallow for DVHE is available directly on Firefox Add-ons: **[get it on addons.mozilla.org](https://addons.mozilla.org/firefox/addon/mallow-for-dvhe/)**. Firefox installs it for good and updates it by itself. The downloads on GitHub are for Chrome and the other Chromium browsers (and Safari) only.

For Chrome and the others, download the latest version from the **[Releases](https://github.com/WooDPlank06/Mallow-for-DVHE/releases/latest)** page.

| Browser | How to install | How it updates |
|---|---|---|
| **Chrome, Edge, Brave, Opera, Vivaldi, Arc** on Mac, with Homebrew | `brew install WooDPlank06/mallow-for-dvhe/better-portal-dvhe`, then `better-portal-dvhe setup` (see below) | By itself, with `better-portal-dvhe autoupdate on` |
| **Chrome, Edge, Brave, Opera, Vivaldi, Arc** without Homebrew | Unzip `Mallow-for-DVHE.zip`, then the `-chrome` zip inside it, and load that folder: `chrome://extensions` → *Developer mode* → *Load unpacked* | The extension tells you when a new version is out and downloads it; the updater in its folder installs it |
| **Firefox, Zen** | **[Add it from addons.mozilla.org](https://addons.mozilla.org/firefox/addon/mallow-for-dvhe/)** (not from this repository) | By itself, through addons.mozilla.org |
| **Safari** | Load the Chrome build, then run `Make Safari app.command` in its folder (needs Xcode) | Update the folder, then run the script again |

### With Homebrew (Mac)

```bash
brew install WooDPlank06/mallow-for-dvhe/better-portal-dvhe
```

Then tell it which folder your browser uses:

- **You already use the extension:** give its current folder, so all your data stays (settings, AI summaries, events, game save):
  ```bash
  better-portal-dvhe setup "/path/to/your/extension/folder"
  ```
  (On `chrome://extensions`, *Details* shows the folder next to *Loaded from*.)
- **New install:** `better-portal-dvhe setup` makes a folder in *Application Support* and tells you how to load it once.

Then, to update with no action at all:

```bash
better-portal-dvhe autoupdate on      # every Monday at 9:07; 'better-portal-dvhe update' any time for sooner
```

Other commands: `better-portal-dvhe update` (now), `better-portal-dvhe status`, `better-portal-dvhe autoupdate off`. After a plain `brew upgrade`, run `better-portal-dvhe sync`.

**Don't remove the extension from your browser to update it**: that deletes its data.

## Make your own Funky wallpaper pack

The Funky wallpapers come as a separate file, so you can make your own with your pictures:

1. Open [`funky-pack-maker/index.html`](funky-pack-maker/index.html) ([online](https://woodplank06.github.io/Mallow-for-DVHE/funky-pack-maker/), or download it and double-click it).
2. Add your pictures (JPEG, PNG, WebP or animated GIF, up to 24), give each a name, and choose how it fits the screen.
3. Click **Download the pack** to get `Better-Portal-DVHE-Funky-pack.bpwall`.
4. In the extension: **Settings → Wallpaper → Funky → Add the Funky pack**.

The page runs entirely in your browser: your pictures are never uploaded. You can also open an existing pack in it to rename, add or remove pictures. Only use pictures you made yourself or are allowed to share.

## Security and privacy

- Every build is signed with the developer's private key, which never leaves the developer's computer. Homebrew, the update scripts and the release tool all check that signature before installing anything: a build changed by someone else is refused.
- The Firefox version is reviewed and signed by Mozilla and comes from addons.mozilla.org, not from this repository.
- Once a week the extension downloads [`latest.json`](latest.json) from this repository to see whether there's a new version (you can turn this off in *Settings → Update the extension*). Nothing about you is sent; GitHub sees your IP address, as with any website.
- Your portal data stays in your browser.

## Licence

Mallow for DVHE's own code is under the [MIT License](LICENSE). It includes third-party components under their own licences (WebLLM and Apache TVM under Apache 2.0, the Inter and Space Grotesk fonts under the SIL Open Font License, and a few small libraries): see [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt). The licence doesn't cover the De Vinci name or logos, which belong to De Vinci Higher Education.
