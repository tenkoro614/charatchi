# 2048 (bundled copy)

This folder holds the original **2048** by Gabriele Cirulli, copied from
https://github.com/gabrielecirulli/2048 (commit 478b6ec) under the MIT License (`LICENSE.txt`).

- `js/` and `style/` are unmodified files from that repository (only the files this page needs).
- `index.html` is a trimmed version of the original page: the same game markup, without the surrounding text.
- `boot.js` and `frame.css` are Charatchi's own: they start the game without saving to the browser, expose it as
  `window.game2048` so Mochi can see the board, and fit the grid into the Play sheet with room for Mochi around it.

The player and Mochi take turns, and each move is a real arrow-key press sent to this page (see `../watch2048.js`).
`frame.css` also hides the page's heading (the Play sheet shows the score) and slows the tile slide a little so
Mochi's push can be seen carrying the tiles.
