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
