"use strict";
/* ═══ app.js — bottom-nav wiring + startup (always loaded last) ═══ */

$$(".nb[data-a]").forEach(
  (b) =>
    (b.onclick = () => {
      const a = b.dataset.a;
      if (a === "text") addText();
      else if (a === "img") $("#file").click();
      else if (a === "gen") generate();
      else if (a === "dl") download();
    }),
);

/* starter poster */
S.els = [
  {
    id: id(),
    type: "text",
    x: 90,
    y: 470,
    w: 900,
    rot: 0,
    text: "YOUR EVENT TITLE",
    size: 170,
    font: "Bebas Neue",
    weight: 400,
    lh: 1.1,
    align: "center",
    role: "ink",
  },
  {
    id: id(),
    type: "text",
    x: 140,
    y: 760,
    w: 800,
    rot: 0,
    text: "Date · Time · Place\nTap this text to change it, or add images and press Generate.",
    size: 38,
    font: "DM Sans",
    weight: 400,
    lh: 1.4,
    align: "center",
    role: "accent",
  },
];

renderAll();
document.fonts.ready.then(renderPoster);
requestAnimationFrame(fit);
