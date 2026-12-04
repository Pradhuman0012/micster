# MICSTER

**Your Stage. Your Words. Your Moment.**

A premium, mobile-first toolkit for wedding anchors, emcees and event hosts. Plain HTML, CSS and JavaScript: no framework, no build step, no backend.

## Features

- **List tab**: the current function's whole programme — tap a row to host from there, tick it when done, 📄 opens its script.
- **Weddings and their functions**: give each function (Haldi, Mehndi, Mahila Sangeet, Sangeet, DJ Night, Wedding…) the same *Wedding* name, plus a date and start time. My Events groups them under the couple, in order.
- **Current event**: tap **Set current** on a function in *My Events* (or Settings → Current event). Home then shows only that event: a live clock (with seconds and date), the wedding's functions as tabs (switch Haldi → Sangeet with one tap, or add a function), the function's start time, progress (*4 of 9 done*), what's **up now** (host from here / mark done), what's still to do by type (entries, dances, games, questions, speeches, rituals) and the full programme as a checklist. Moving forward in Live Mode ticks items off automatically. Scripts and Shayari open filtered to that event's occasion (plus its own scripts). Choose *None* to see everything again.
- **Programme item types**: every item in an event has a type (✨ Entry, 💃 Dance, 🎲 Game, ❓ Questions, 🎤 Speech, 🪔 Ritual, 📌 Other). A script is optional, so you can list a game or the cake cutting just by its name.
- **Welcome & language**: the first launch asks for English or हिंदी (the default follows the phone's language) and your anchor name. Change either one later in **Admin**.
- **Reads in your script**: in Hindi, Roman Hinglish scripts show in Devanagari (Noto Devanagari font). In English, Devanagari scripts show in Roman Hinglish. English-language scripts are left as they are, and the stored text never changes (`js/translit.js`). Search finds "shaadi" and "शादी" alike.
- **Light and dark mode**: follows the phone's setting until you choose Auto, Light or Dark in Admin (or use the sun/moon button).
- **Anchor mode ("Reading as")**: for two-anchor scripts, pick *Everyone*, *Lucky* or *Shruti* on the event, the script or in Live Mode. Your lines show in full and your partner's shrink to a short faded cue, so you always know when it's your turn.
- **Admin** (gear on Home): your profile, language, theme and text size; manage (edit or delete) events, scripts, shayari and openings; **Export / Import backup** (JSON) to move data to another phone; Reset.
- **Home**: search everything, Start Hosting, quick actions, your next event, occasions, recently used, favourites.
- **Occasions** (Wedding, Sangeet, Haldi, Mehndi, DJ Night…): each has its own page with its scripts, its shayari and **Quick Shayari**. DJ Night has a **Couples & dances** list: who dances, the song for the DJ, and how to call them up.
- **Scripts**: Hindi, Hinglish and English scripts in 8 categories. Tap one to open it, then copy, favourite, add to an event, edit, or **Read Live**.
- **Shayari**: 8 categories, with search and filters.
- **My Events**: every wedding in one place (Upcoming / No date / Past). Each event shows its details (date, venue, anchors, notes), then:
  1. **Opening**: choose from 7 ready-made openings, edit any of them, or write a new one.
  2. **Programme**: add **performances** (performers, song and the call-up script) or library items. **Drag the ⋮⋮ handle** to reorder on the spot, or use the ⋯ menu (move up/down, edit, remove). Scripts written inside an event belong to that event and stay out of the general library. *Somesh & Pooja Wedding* comes pre-loaded (`js/events.js`).
- **Speaker labels**: a line on its own ending in a colon becomes a label. One or two words (`LUCKY:`, `SHRUTI:`) means a speaker, which anchor mode uses. Anything longer (`Performance ke baad:`) is a stage direction. `ANCHOR 1:` and `ANCHOR 2:` map to the event's first and second anchor.
- **Live Hosting Mode**: full-screen, high-contrast reading view with very large text.
  - **Programme sheet**: tap the counter (`3 / 8 ▾`) to see the whole show — done ✓, *Now*, *Next*, and every song. Tap any item to jump to it, press **Next** on a later item to move it up (the event's order is saved too), **copy the song list for the DJ**, or add a performance on the spot.
  - The bottom line shows what's next and its song.
  - **Stage timer**: ⏱ under the counter shows time on the current item (it resets when you move on); the programme sheet shows the total show time.
  - **Notes** (✎ in the top bar): jot reminders during the show — saved to the event automatically; a gold dot means there are notes.
  - Prev/Next buttons, swipe left or right, arrow keys, and PageUp/PageDown for presentation clickers.
  - A− / A+ text size, which is remembered.
  - One-tap copy and favourite.
  - **Quick Shayari** button: read a shayari to fill a gap, then tap *Back to script* (or Next) to carry on where you were.
  - Shows the song and performers, so you can cue the DJ.
  - Keeps the screen awake through the Wake Lock API where the browser supports it.
  - Exit with ✕, Esc or the phone's Back button.
- **Saved on the device**: everything is stored in `localStorage`. Use **Admin → Export backup** often, because clearing the browser's data deletes it.

## Structure

```
index.html
css/style.css
js/theme.js      applies the saved light/dark choice before first paint
js/i18n.js       English / Hindi text
js/translit.js   Hinglish ⇄ Devanagari display
js/scripts.js    built-in scripts + categories
js/shayari.js    built-in shayari
js/events.js     pre-built events and their own scripts
js/storage.js    localStorage layer
js/app.js        routing, views, Live Mode
assets/icon.svg
```

## Run locally

Open `index.html` in a browser. To serve it instead:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

> Copy and Wake Lock need a secure context (HTTPS or localhost). From `file://` the copy button falls back to an older method, and the screen may not stay awake.

## Deploy to GitHub Pages

1. Create a GitHub repository and push these files to the **root** of the `main` branch, so `index.html` sits at the top level.
2. Open **Settings → Pages**.
3. Under *Build and deployment*, set **Source** to *Deploy from a branch*, choose **main** and **/ (root)**, then click **Save**.
4. After a minute the site is live at `https://<username>.github.io/<repo>/`.

Every path is relative (`./css/style.css`) and navigation uses hash routes (`#scripts`, `#event/…`), so it works from a project subpath without server-side routing.

## Customising

- Theme colours are CSS variables at the top of `css/style.css`.
- To add built-in content, add entries with **new ids** to `js/scripts.js`, `js/shayari.js` or `js/events.js`. They appear for existing users on their next visit. Their edits and deletions are kept, because each built-in id is only added once.
