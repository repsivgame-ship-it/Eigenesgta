# WESTHAVEN / Harbor Stories

Version 0.10 menu update. This private repository currently contains the menu source only; the engine, game logic, artwork, 3D assets and audio are in the separate full project ZIP.

To apply to the existing 0.9 source, place `menu.js` next to `index.html`, then include `<script src="menu.js"></script>` immediately before the game script, after the `#message` element. The existing game sets the loading progress and enables Story once assets are loaded. The menu also supports embedded `window.WH_DATA` artwork.

The full 0.10 ZIP includes this menu integration and the existing third-person game. No public deployment has been made.
