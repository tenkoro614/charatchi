# 2048 (bundled copy)

This folder holds the original **2048** by Gabriele Cirulli, copied from
https://github.com/gabrielecirulli/2048 (commit 478b6ec) under the MIT License (`LICENSE.txt`).

- `js/` and `style/` are unmodified files from that repository (only the files this page needs).
- `index.html` is a trimmed version of the original page: the same game markup, without the surrounding text.
- `boot.js` and `frame.css` are Charatchi's own: they start the game without saving to the browser, expose it as
  `window.game2048` so Mochi can see the board, and fit the page into the Play sheet.

Mochi plays by sending real arrow-key presses to this page (see `../watch2048.js`).
