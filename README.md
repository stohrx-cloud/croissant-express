# Croissant Express Bakery: sample site

A concept site for Croissant Express Bakery, 325 Lakeshore Road East, Oakville. Plain HTML, CSS and JS; open `index.html`.

- The menu and prices are read from photos of the chalkboard in the shop. A few prices were partly hidden and need confirming (see below).
- Hours are a placeholder (weekdays 7 to 5, weekends 8 to 4): set them in `HOURS` at the top of `app.js` and in the Visit row of `index.html`.
- The pickup order is a preview. It adds up a real order but sends nothing yet.

To confirm with the bakery: French Toast, Eggs Benedict, Breakfast Wrap, Avocado sandwich and Veggie Chili prices; what the two drink prices mean (set as small and large); smoothie prices; hours; the Instagram handle.

Tools (need the Playwright in the npx cache): `node tools/shoot.mjs shots 1440 900`, `node tools/check.mjs chrome|webkit`.
Photos: the counter photo is the bakery's own room; the studio photos are from Pexels (31986590, 1775029, 1775033, 1775034, 1775037, 6226288, 13439075; for /3 also 30110688, 14686502, 38845331, 36405069, 5436437, cropped by tools/img3.py).
