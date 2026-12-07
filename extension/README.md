# Mallow for DVHE

A browser extension that gives the De Vinci Higher Education student portal (my.devinci.fr) a cleaner, modern interface. It also adds a few things the portal doesn't have: a Campus news feed built from your Viva Engage communities and summarized by an AI that runs on your own computer, an association directory, a filled-in school contacts page, and "Add to Outlook" buttons.

> Still changing: please report anything that breaks.
>
> **Unofficial.** This is a personal student project. It is not made, endorsed or supported by De Vinci Higher Education (DVHE), ESILV, EMLV, IIM or Microsoft. Use it at your own risk; the classic portal is always one click away.

---

## What it does

- **New look for the whole portal.** Menus on top, quick access on the side, 14 colour themes, a dark mode, 50 wallpapers (gradients, night skies with constellations, scenes and patterns, or your own picture) with glass-like boxes that blur them, a banner in 19 colours or your own (solid, gradient or glass), and a search bar (press `/`) that finds any page, course or document.
- **Redesigned pages.** Home, Calendar (week, month and list views), Grades (with averages weighted by each module's coefficient, taken from *My courses*), Attendance & absences, Courses, Documents, School contacts and Internship offers. Every other portal page keeps its content but gets the new design.
- **Your own events in the calendar.** Press **New event** (or click an empty slot in the week view) to add a study session, an appointment or anything else. Your events have their own colour and filter, can be edited or deleted, and, if you tick the box, are copied to your Outlook calendar. Editing or deleting one updates Outlook too. Online classes are marked with a dashed outline and a camera.
- **Room occupancy timeline.** Every hour has the same width, and bookings are coloured by school. **Find a free room**: pick a start time (8:15, 10:00, 11:45… or whenever a room frees up), how long you need it, and optionally a building, room type or number of seats; free rooms are listed and highlighted.
- **English or French.** The whole extension (menus, buttons, messages, dates, association descriptions) follows the portal's language. Change it in *Settings → Language*, which also switches the portal.
- **Your own quick-access links.** In *Settings → Your quick-access links*, pick any portal page from the list (grouped like the menus), or choose *Other website…* to add an outside link. They appear in the left bar under the school's links, where you can also remove them.
- **Campus news (School life menu).** Every thread from your Viva Engage communities appears as one post.
  - Long posts are summarized by a small AI running in your browser, and it's checked to avoid made-up details (see below).
  - Posts about events that are already over are hidden.
  - When the same news is posted in French and in English, only the version in your portal's language is shown.
- **De Vinci Learning announcements and documents.** *School life → Course announcements* lists the files, folders and links added to your courses in the last 30 days, and every announcement of the last 60 days from your current semester's DVL courses (search, course filter, Show original, Add to Outlook). They update together with Campus news (daily, or with either Refresh button). The home page shows the latest ones (last 30 days) from the DVL courses of your current semester, summarized by the local AI like Campus news. The first time, a background tab may open for a few seconds to sign you in to DVL.
- **Flag announcements.** The flag button on any Campus news post or De Vinci Learning announcement (on their pages or in the home lists) pins it in a **Flagged** box at the top of the home page, between the greeting and your next class, and takes it out of the lists below. Click the flag again to unflag it. Flags are kept in this browser, even after the post leaves the feed.
- **A home page made of widgets, on a grid.** Under the greeting, the page is a grid of cells: press *Edit home* to choose how many columns it has (2 to 8), drag widgets by their handle to any cell, drag their corner to resize them (1×1 at the smallest), or turn one from a row into a column when there's room. Other widgets make room and everything settles upwards. With the keyboard: arrows move, Shift + arrows resize. Besides the portal's own (next class, news, De Vinci Learning, today's classes, exams, grades, absences, your events…), you can make your own notes, link lists, countdowns and to-do lists. The layout stays in this browser; on a phone, widgets are shown one under the other.
- **Overkill Kibble Defense**, a factory defence game that comes as its own file, `Better-Portal-DVHE-Overkill-Kibble-Defense.bpkibble`, added in *Settings → Games* (like the Funky pack). Pests raid the Kibble Works, a cat-food factory; you defend it with weapons fed by a real production line: fabricators make bolts, shells, fuel, coolant or power cells, conveyors and distributors carry them, and superchargers and amplifiers boost the weapons around them, more so in clusters. Seven damage types (fire, ice, magic, piercing, bludgeoning, explosive, default) meet pests that resist, ignore or fear them; magic comes late and only touches spectral pests. Three currencies: each presence you validate gives 5 coins and 1 XP (once per class); waves give a little XP; each round won gives a paw token. Paw tokens and coins pay for research (new buildings and recipes); XP and coins pay for each weapon's workshop tree, one branch at a time, with 60% back when you switch. All-time XP gives your level. Zones and maps reveal themselves one at a time; Mallow turns up late, as the floor manager. A dev mode lets you test everything. Without the game file there's no game, and no coins or XP. Progress is kept by the extension. The extension only holds the engine: the game file holds the content, checked before use.
- **The Unwritten**, a story-driven, turn-based fantasy RPG told in episodes, one every two weeks (about 15–20 minutes each). It comes as its own file, `Mallow-for-DVHE-The-Unwritten.bpgame`, added in *Settings → Games*; each new episode is a small `.bpepisode` file added the same way. In the canal city of Calvaro, your thread of fate has been cut: lead a small party through conversations with visible dice rolls, choices that carry over from episode to episode, and fights on a grid where shoves, canals and bells matter. Each validated class gives 5 gold and 1 Inspiration (a reroll). Episode 1, *Still Bells*, comes with the game.
- **Add to Outlook.** One click adds an event from a news post or from your timetable to your Outlook calendar, and a second click removes it. You can also download an `.ics` file for any other calendar app.
- **Mallow, the portal cat.** A small chocolate cat loafing in the bottom-left corner of every portal page. His eyes follow your pointer and he blinks when you click him. He gives you all the extension's messages (AI progress, Outlook, updates…) in his speech bubble, and tells you when a **new grade** or a **new document** appears (he checks every 20 minutes while the portal is open), never about Campus news or course announcements. Click him to see what's new. Pick his coat among 20 inspired by real breeds (Siamese, Maine Coon, Bengal, Russian Blue…) and his size (small to extra large) in *Settings → Mallow*. He introduces himself the first time; turn him off, or ask him to introduce himself again (*Introduce yourself, Mallow*), in *Settings → Mallow*.
- **Student life.** A directory of the 63 associations listed in the school's app with short descriptions and how to reach each one (email, Instagram, LinkedIn, website and its page on devinci.fr), plus a 13-question "Find your association" quiz that ranks every association against your answers and shows all close matches (3 to 9), each with the reasons it fits.

## Privacy

- Everything runs in **your** browser and uses **your own** sessions. Nothing is sent to any server run by this extension, because there isn't one, and there is no tracking or analytics.
- The only things downloaded from elsewhere are the AI model and its engine, once, if you turn the AI on: from Hugging Face (huggingface.co) and GitHub (raw.githubusercontent.com). Those sites see that a download happened, nothing about you or your posts.
- The fonts are built into the extension: no request goes to Google Fonts.
- The AI model runs locally. Your posts are never sent to an online AI.
- Your data (settings, news posts, summaries, flags, events added to Outlook) is kept in the extension's own storage, which the portal's pages can't read.
- "Add to Outlook" opens Outlook with the event's title, time and place in the address (they end up in your browser history, like any Outlook link); the description is typed into the form instead.
- Each person who installs it sees only their own portal, Viva Engage and Outlook data.

---

## Requirements

- A DVHE student account (my.devinci.fr).
- A desktop browser: **Chrome, Edge, Opera (incl. GX), Brave, Comet** (recommended), **Firefox 128+** (from addons.mozilla.org), or **Safari 17+** on a Mac. DuckDuckGo can't run it (see below).
- For AI summaries (optional):
  - A browser with **WebGPU**: a recent Chrome, Edge, Brave or Opera, or Firefox on Windows. Hardware acceleration must be turned on.
  - About **2 GB of free disk space** for the one-time model download (1 GB for the lighter model).
  - Roughly 2.5 GB of graphics memory.

## Installation

**Firefox and Zen:** install Mallow for DVHE from its page on addons.mozilla.org: **[Mallow for DVHE on Firefox Add-ons](https://addons.mozilla.org/firefox/addon/mallow-for-dvhe/)**. Firefox installs it for good and updates it by itself; nothing to download from here.

For the other browsers the extension isn't on any extension store, so you install it by hand. Everything comes in one download, **`Mallow-for-DVHE.zip`**. Unzip it once to get:

| File | For |
|---|---|
| `Mallow-for-DVHE-chrome.zip` | Chrome, Edge, Opera, Brave, Comet and Safari |
| `Mallow-for-DVHE-chrome.zip.sig` | The signature the update scripts check (you can ignore it) |
| `README.md` | This guide, in English |
| `README.fr.md` | This guide, in French |

Then unzip the build into a folder you'll keep (see your browser below). The extension shows up as **Mallow for DVHE**; its exact version is in *Settings → Update the extension*.

### Which browsers work

| Browser | Works? | Notes |
|---|---|---|
| Chrome | Yes | Main test browser. |
| Edge | Yes | |
| Opera / Opera GX | Yes | |
| Brave | Yes | Brave Shields don't affect it. |
| Comet (Perplexity) | Yes | Built on Chromium, installs like Chrome. |
| Firefox 128+, Zen | Yes | Install it from [addons.mozilla.org](https://addons.mozilla.org/firefox/addon/mallow-for-dvhe/), not from the zip. |
| Safari 17+ (Mac) | Yes, with Xcode | Safari only takes extensions wrapped in a Mac app; a script makes it. |
| Phones | **No** | Phone browsers aren't supported. |
| DuckDuckGo | **No** | DuckDuckGo's browser doesn't let you install extensions (on Windows it only allows two password managers, Bitwarden and LastPass; on Mac none). Nothing on our side can change that. |

The local AI summaries also need WebGPU, which depends on the browser and the computer: it's the most reliable in Chrome, Edge, Opera and Brave. Without WebGPU everything else still works and you get short summaries instead.

### Chrome, Edge, Opera, Brave, Comet

1. Unzip `Mallow-for-DVHE-chrome.zip` into a folder you'll keep, for example `Documents\Mallow for DVHE`.
2. Open the extensions page (typing `chrome://extensions` works in all of them):
   - Chrome / Comet: `chrome://extensions`
   - Edge: `edge://extensions`
   - Opera / Opera GX: `opera://extensions`
   - Brave: `brave://extensions`
3. Turn on **Developer mode** (top right, or in the left menu in Edge).
4. Click **Load unpacked** and select the folder you unzipped (the one that contains `manifest.json`).
5. Pin the extension with the puzzle-piece icon if you like. Clicking it opens the new portal.

### Firefox (128 or newer)

The Firefox version is on Firefox Add-ons (addons.mozilla.org) and isn't part of `Mallow-for-DVHE.zip` anymore.

1. Open **[Mallow for DVHE on Firefox Add-ons](https://addons.mozilla.org/firefox/addon/mallow-for-dvhe/)** in Firefox (or Zen) and click **Add to Firefox**.
2. If the portal doesn't change, open `about:addons` → Mallow for DVHE → **Permissions** and allow *my.devinci.fr*.

Firefox keeps it installed and updates it by itself. If you loaded an earlier version from a folder (`about:debugging`), install it from addons.mozilla.org instead.

### Safari (Mac, Safari 17 or newer)

1. Install **Xcode** from the App Store (free, large) and open it once.
2. Unzip `Mallow-for-DVHE-chrome.zip` into a folder you'll keep.
3. Double-click **Make Safari app.command** in that folder (if macOS blocks it, open Terminal, type `bash ` with a space, drag the file in and press Enter). It turns the extension into a small app in your Applications folder.
4. In Safari: **Settings → Advanced** → tick *Show features for web developers*; then **Settings → Developer** → tick *Allow unsigned extensions*.
5. **Settings → Extensions** → tick Mallow for DVHE and allow it on my.devinci.fr.

Safari turns *Allow unsigned extensions* off every time it quits, so tick it again after restarting Safari. If the script can't build the app by itself, it opens the project in Xcode: choose your Apple ID under *Signing & Capabilities* and press Run.

---

## First use

1. **Sign in to my.devinci.fr** as usual. The new design appears on every portal page.
2. **Campus news:** sign in once to **Viva Engage** (https://engage.cloud.microsoft) with your school account, in the same browser.
   - Open *School life → Campus news* and click **Refresh from Viva Engage**.
   - A background tab opens for a few seconds to read your communities.
3. **AI summaries (optional):** in *Settings → AI summaries*, turn the switch on and choose a model:
   - **Qwen 2.5 · 3B:** best accuracy, about 2 GB.
   - **Qwen 2.5 · 1.5B:** faster, about 1 GB.

   The model downloads once and then works offline.
4. **Add to Outlook:** sign in once to **Outlook on the web** (https://outlook.office.com) in the same browser.

### The daily update

Up to 4 times a day (twice by default): the first time you open the portal each day, then at your first visit after each chosen time (1 to 4 updates a day, set in *Settings → Daily update*: twice means also after 12:00; 3 times, after 12:00 and 17:00; 4 times, after 10:00, 13:00 and 17:00), the extension:

1. fetches new posts from Viva Engage;
2. has the AI compare possible French/English duplicates;
3. summarizes the new posts.

A notification in the corner says how long it should take; the estimate learns your computer's speed. Please **keep the tab open** until it finishes. You can keep using the portal in that tab. If you close it, the update continues the next time you open the portal that day.

You can also run it any time with **Refresh from Viva Engage** or **Summarize now** on the Campus news page.

### How summaries avoid made-up details

- The AI is told to use only what the post says.
- Every sentence it writes is checked against the post. A sentence is **removed** if it contains a name, number, date, day, month or link that isn't in the original.
- If too little survives, the post's own first lines are shown instead, labelled **Opening lines**. Short posts are shown in full.
- Every post has **Show original** and **Open in Viva Engage**, so you can always check.

### Add to Outlook

- **Adding:** a hidden Outlook tab opens with the event filled in, the extension presses Save, and the tab closes.
- **Removing:** Outlook opens in a tab next to the portal for a few seconds, the extension deletes the event, and you're brought back.
- Date, time and place are read from the post and shown next to the button. Check them before adding.
- Only events added with the button can be removed with it. If you rename or move the event in Outlook, delete it there.
- **Timetable tip:** for your classes and exams, it's easier to subscribe once to the portal's iCal link (*Calendar → iCal feed*) in Outlook, under *Add calendar → Subscribe from web*.

---

## Settings

Open them from the gear icon or *My account → Settings*.

Each section folds open with a click and shows its current choice when closed. **General** comes first, then **Customization**.

General:
- **Language:** English or Français (changes the portal's language too).
- **Open the portal in the new design:** when on, my.devinci.fr opens in the new design automatically. Turn it off to keep the classic portal and open the new design only from the extension button.
- **Daily update:** on/off for the automatic reading (1 to 4 times a day, your choice) of Viva Engage and De Vinci Learning (with it off, they update only when you press Refresh).
- **AI summaries:** on/off, model choice, **Check the graphics card**, **Redo all summaries**, and **Delete the downloaded model**.
- **Update the extension:** opens the step-by-step update page.
- **Feedback:** *Send feedback* opens the feedback form (Microsoft Forms) with your version, browser and current page already filled in. It's also at the bottom of every page. Nothing is sent until you submit the form.
- **Reload all data now.**

Customization:
- **Theme and banner:** 14 colour themes, plus the banner's colour (19 or your own) and style (solid, gradient or glass).
- **Dark mode.**
- **Class colours by building:** one switch. Classes on campus take the colour of their building (A blue, B purple, C teal), a darker shade the higher the floor; the room tells both (PARC-A305 → building A, floor 3). Other rooms are grey, online classes orange, your own events green, exams red. Off, every class on campus is the same blue.
- **Style:** Standard, or Minimal: every page as a clean line drawing in the Space Grotesk typeface (white sheet with a dot grid, thin outlines, no colours or shadows). Works with dark mode; wallpapers and themes pause while it is on.
- **Wallpaper:** 50 wallpapers or your own picture, and how strongly the glass boxes blur it.
  - **Funky pack (optional):** three extra pictures that come as a separate download, `Better-Portal-DVHE-Funky-pack.bpwall`, so the extension stays light. In Settings → Wallpaper → Funky, press **Add the Funky pack** and pick the file. **Delete the Funky pack** (press twice) removes it from the browser; if one of its pictures was your wallpaper, the wallpaper goes back to none. The pack stays installed through updates.
- **Mallow:** on/off, his size, his coat (32 breeds, plus the Special Cats Ponyo, Patachon, Loki, Maddy, Maloo and Bernard), and *Introduce yourself, Mallow*.
- **Your quick-access links:** pick portal pages from a list or add another website; remove them from the left bar.

To see the original version of any page, use **Classic version of this page** at the bottom, or add `?fsclassic=1` to the address.

## Updating

**Don't remove the extension to update.** Removing it deletes the downloaded AI model, the summaries and the news posts.

From version 1.26.0, the extension checks its own folder: as soon as a new version's files are in place, it **restarts by itself** and reloads the portal (no need to press Reload on the extensions page). *Settings → Update the extension* opens a page with these steps.

1. Download the new `Mallow-for-DVHE.zip` into your **Downloads** folder (don't unzip it).
2. Put it in the extension's folder:
   - **Windows:** the first time, open the extension's folder and double-click **Update Better Portal DVHE.cmd** (if Windows warns you, click *More info* → *Run anyway*). It takes the newest `Mallow-for-DVHE.zip` from Downloads, picks the right build for your browser inside it, installs it and adds an **Update Mallow for DVHE** shortcut to your desktop. Next times, just double-click that shortcut.
   - **Mac:** the first time, open the **Terminal** app, type `bash ` (with a space), drag **Update Better Portal DVHE.command** from the extension's folder into the window and press Enter. Started this way, macOS doesn't ask for approval in System Settings. The script installs the update and adds an **Update Mallow for DVHE** launcher to your **Downloads**, next to where the zip lands: next times, just double-click it. (If you delete it, the next update made from the extension's folder puts it back.) The launcher is written on your Mac, so macOS doesn't block it, and the script clears macOS's “downloaded from the internet” mark from the extension's folder (only after the signature check), so its scripts no longer need approval either.
   - **By hand:** unzip it, then unzip `Mallow-for-DVHE-chrome.zip` inside it and copy everything into the extension's folder, replacing the files (the files must sit next to `manifest.json`, not in a subfolder).
3. Open the portal (or keep it open): the extension restarts with the new version and Mallow tells you.

The update scripts are for Chrome, Edge, Opera, Brave, Comet and Safari (Firefox updates from addons.mozilla.org). They only install **official builds**: each build in the zip is signed with the developer's key, and the scripts check that signature before copying anything, so a zip made or changed by someone else is refused. They also copy only the kinds of files an update contains. On **Safari**, run the update script, then run **Make Safari app.command** again to rebuild the app.

**From GitHub, with Homebrew (Mac):** when the extension is published on GitHub, `brew install <name>/better-portal/better-portal-dvhe`, then `better-portal-dvhe setup "<your extension folder>"` keeps that folder up to date (your data stays), and `better-portal-dvhe autoupdate on` does it once a week by itself (`better-portal-dvhe update` any time for sooner). Without Homebrew, the extension checks GitHub once a week and Mallow offers the download when there's a new version (*Settings → Update the extension* has the switch and a *Check now* button). On Firefox and Zen, addons.mozilla.org updates it. Details in the repository's README.

Not sure where the extension's folder is? On the extensions page, *Details* on Mallow for DVHE shows it next to *Loaded from*.

The Windows script runs with PowerShell's *Bypass* setting for that one window only, because Windows blocks unsigned local scripts by default; nothing is changed on your computer, and the script refuses any update whose signature doesn't match.

## Troubleshooting

| Problem | What to do |
|---|---|
| Mallow says "The new design couldn't start on this page" | The classic portal stays usable. Send the developer the line Mallow shows (error and browser). |
| "A connection is needed" (from Mallow, or in a box at the bottom when Mallow is off) | One of the sites the extension reads from (my.devinci.fr, Viva Engage, De Vinci Learning or Outlook) signed you out. Click its **Sign in** button, sign in, then come back to the portal tab: it updates by itself. |
| "This browser has no WebGPU" | Update your browser and turn on hardware acceleration (Settings → System). Without WebGPU, posts show their opening lines instead of summaries. |
| "No available adapters." in the extension's Errors, or "WebGPU found no graphics adapter" | The browser can't use your graphics card. Turn on *Use graphics acceleration when available* (Settings → System), restart the browser, and check `chrome://gpu` (WebGPU should say "Hardware accelerated"). Then click **Try again** on the AI bar. The extension checks only once every 3 days in the meantime, so the error stops piling up. |
| The first AI update takes long | That's the one-time model download (1–2 GB). Later updates only summarize new posts. |
| Outlook opens in the Outlook *app* instead of the browser | Go to `chrome://apps`, right-click Outlook, and turn off **Open supported links**. |
| A page looks broken | Use **Classic version of this page**. The portal may have changed; please report it. |
| A French/English duplicate is still shown, or two different posts were merged | Use the post's links to see both versions on Viva Engage, and report the two posts. |
| Warning about `powerPreference` on the extensions page | Harmless; click **Clear all**. |

## Known limitations

- The extension reads the portal's, Viva Engage's and Outlook's own pages. If DVHE or Microsoft change them, parts may stop working until the extension is updated.
- Outlook add/remove works by pressing Outlook's own Save and Delete buttons (English or French interface).
- Small AI models can still misread a post. The checks remove unsupported details, but always read the original for anything important, such as deadlines, rooms or prices.
- School contacts, association descriptions and association contacts come from the school's public pages and its association directory on devinci.fr (checked November 2026) and may become outdated. Each card links to its source.

## Files

| File | Role |
|---|---|
| `manifest.json` | Extension definition (name *Mallow for DVHE*). The Firefox version, published on addons.mozilla.org, has its own (background script instead of service worker, Firefox id). |
| `store.js` | Keeps the extension's data in its own storage (not in the portal's), and moves old data there once. |
| `LICENSE.txt`, `THIRD-PARTY-NOTICES.txt` | The MIT License for Mallow for DVHE's own code, and the licences of the third-party parts it includes (WebLLM, Apache TVM, fonts, small libraries). |
| `fonts.js`, `OFL.txt` | Inter and Inter Display, plus Space Grotesk for the Minimal style, built in (no Google Fonts), and their licence. |
| `content.js`, `app.js`, `styles.js` | The new interface and its styles. |
| `data.js` | Reads data from my.devinci.fr. |
| `assos.js`, `contacts.js` | Association directory and school contacts. |
| `gpucheck.html`, `gpucheck.js` | The graphics check (Settings → AI summaries → Check the graphics card). |
| `wallpapers.js` | The wallpapers (gradients, scenes and patterns drawn in code). |
| `mallow-art.js` | Mallow's drawing, his 20 breed-inspired coats and the Special Cats. |
| `games.js` | The games core: several games can be installed side by side, each from its own file. It reads game and episode files (data only, never code) and knows the kits, the kinds of game the extension can run; each game keeps its own progress. Episode files add content to a game that's already installed. |
| `rpg-core.js`, `rpg.js` | The story-RPG kit, which The Unwritten runs on: checks and loads the game and episode files, then the rules (dice, ability checks, choices, the Fray, approval, turn-based fights on a grid) and the screens. The story itself is in the separate `.bpgame` and `.bpepisode` files. |
| `kibble-core.js`, `kibble.js` | The tower-defense kit, which Overkill Kibble Defense runs on: checks and loads the game file, then the rules (factory, damage types, research, workshop), the screens and the drawing. The game's content is in the separate `.bpkibble` file. |
| `mallow-run.js` | A small hidden game starring Mallow. Finding it is up to you. |
| `mallow.js` | Mallow the cat: drawing, eyes, intro, and the new-grade / new-document watcher. |
| `update.html`, `update.js` | The updater page (steps to install a new version, then waits for it). |
| `Update Better Portal DVHE.cmd`, `update.ps1`, `Update Better Portal DVHE.command` | Update scripts for Windows and Mac: install the newest `Mallow-for-DVHE.zip` (or the single `-chrome` build) from Downloads into the extension's folder. |
| `Make Safari app.command` | Mac only: wraps the extension in a Safari app with Apple's converter (needs Xcode). |
| `feedback.js` | The feedback form's link (Microsoft Forms). |
| `i18n.js` | French version of the interface. |
| `engage-main.js`, `engage-bridge.js` | Read your Viva Engage communities. |
| `dvl-bridge.js` | On Firefox and Zen, makes De Vinci Learning requests from a DVL tab, because those browsers don't send your DVL sign-in with the extension's background requests. |
| `ai.html`, `ai.js`, `web-llm.js` | The local AI (WebLLM). `web-llm.js` is a minified copy without the unused structured-output (JSON grammar) engine, which saves about 1 MB. |
| `outlook.js`, `background.js` | Outlook add/remove, De Vinci Learning access and background jobs. |
| `README.md`, `README.fr.md` | This guide, in English and in French. |

The scripts in the zips are minified to save space; the behaviour is the same as the readable sources.

## Credits

- Developed by **WooDPlank**.
- Inspired by the "Fellowship" Design Thinking project.
- Local AI: [WebLLM](https://github.com/mlc-ai/web-llm) (MLC AI, Apache 2.0) with Qwen 2.5 models (Alibaba Cloud), downloaded from Hugging Face.
