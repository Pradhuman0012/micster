# MICSTER

A mobile-first anchoring companion built with plain HTML, CSS and vanilla JavaScript.

## Run locally

Open `index.html` in a modern browser. For clipboard and screen wake-lock APIs, use a secure context such as GitHub Pages (`https://`) or localhost.

## Deploy to GitHub Pages

1. Create a GitHub repository named `micster`.
2. Upload the **contents** of this folder to the repository root (not the enclosing `micster` folder).
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then save.
6. Wait for GitHub Pages to publish the site.

The site will be available at `https://YOUR-USERNAME.github.io/micster/`.

## Data and privacy

Scripts, shayaris, favourites, events and preferences are stored in the browser's `localStorage` on that device. There is no server or cloud sync in this version. Clearing browser storage will clear this local data.

## Project structure

```text
index.html
css/style.css
js/app.js
js/scripts.js
js/shayari.js
js/storage.js
assets/icon.svg
README.md
```


## Install as an app
MICSTER includes a web app manifest and service worker. On supported browsers, use the browser menu and choose Install app / Add to Home Screen. The app shell is cached for offline opening; Google Fonts may require an initial internet connection.

## Display controls
Use the top-right controls to switch light/dark theme or enter browser fullscreen. In Live Hosting Mode, pinch with two fingers to adjust reading text size.

## Running an event
- **Run order:** drag the dotted handle to reorder, or use the three-dot menu for Move to top / up / down / end, Edit and Remove.
- **Done ticks:** tick ✓ as you go; the progress bar shows what is done and what is up now. "Continue from #n" resumes at the first item not done.
- **Games, questions, call-ups:** "+ Game / Q / Call" adds a Game, Audience Question, Call on Stage, Intro, Outro or Break / Note straight into the run order.
- **Live Mode:** tap the counter (e.g. 2 / 6) to see the whole programme, jump to any item, bring one up next, or add a game / question as next. Next ticks the current item done. The ❝ button reads a quick shayari, then "Back to script" returns.

## Built-in content
Scripts ship as a starter library. Shayari ships with two samples per category; add your own from the Shayari tab. Built-ins you edit or delete stay that way.

The service worker is network-first: online you always get the latest deploy, offline the last cached copy opens.

## Two anchors
- Put both names in the event's **Anchors** field (e.g. `Pradhuman, Shruti`). On each phone, pick **I'm reading as** on the event page.
- Tap the **Who?** tag on a run-order row to cycle: first anchor → second → Both → none.
- Inside a script, start a line with a name to split it: `Shruti: …`, `P: …` (a unique first letter works), `Both: …`. Lines without a name keep the last speaker.
- In Live Mode each anchor's lines show in their own colour. Tap **All anchors / Only <you>** under the counter to dim the other anchor's lines.
- **Share → Send the event** makes a link that carries the whole event and its scripts. Opening it (or pasting it under My Events → *Add an event from a shared link*) adds the event on the other phone. Sending it again updates that copy; it is not live sync.
- **Share → Send as text** sends the run order as plain text.
- The *Somesh & Pooja — Sangeet* event and its scripts ship with the app (`EVENT_DATA` in `js/scripts.js`), so anyone who opens the site sees them.
- Live Mode follows the app's light/dark theme.
- **Sections:** a line like `# Intro`, `# Entry` or `# Exit` shows as a heading on stage. The **+ Intro / Entry / Exit** link in the editor drops in all three with each anchor's name.
- **Edit while reading:** the ✎ button in Live Mode opens the current script; save and you're back on it.

## Making two phones match
My Events → **Match the latest app version** replaces this phone's events, scripts and shayari with what ships in the app. The old data is kept on the phone and *Undo* brings it back.

## Exit after a performance
Every performer, family, couple and call-on-stage script, and every script you write yourself, has an **After the performance** block: below the script in Live Mode, on its card in Scripts, and as its own box in the editor. Tap it to write exit lines, or add a shayari or a question. It is saved in the same script under a `# Exit` heading, so it is shared along with the event. Scripts of other kinds get the block when they contain a `# Exit` heading.

## Stage points
Live Mode has a **Points / Full** switch for scripts that have points: a few cue words for each paragraph, so the anchor can look up and speak. Tap a point to see its full words. Points are edited in the script's own editor, one per paragraph with an empty line between them; `FULL` shows that paragraph word for word. They travel with the event link.
