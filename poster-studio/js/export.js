"use strict";
/* ═══ export.js — canvas renderer (thumbnails + PNG download) ═══ */

/* rounded-rect path helper */
function rr(x, X, Y, w, h, r) {
  x.beginPath();
  r = Math.min(r, w / 2, h / 2);
  if (r > 0 && x.roundRect) x.roundRect(X, Y, w, h, r);
  else x.rect(X, Y, w, h);
}

/* draws the whole poster to an offscreen canvas at the given scale */
function render(scale = 1) {
  const c = document.createElement("canvas");
  c.width = Math.round(W * scale);
  c.height = Math.round(H * scale);
  const x = c.getContext("2d");
  x.scale(scale, scale);

  /* background gradient (matches the CSS linear-gradient angle) */
  const th = TH(),
    a = (th.ang * Math.PI) / 180,
    dx = Math.sin(a),
    dy = -Math.cos(a),
    len = Math.abs(W * dx) + Math.abs(H * dy);
  const g = x.createLinearGradient(
    W / 2 - (dx * len) / 2,
    H / 2 - (dy * len) / 2,
    W / 2 + (dx * len) / 2,
    H / 2 + (dy * len) / 2,
  );
  g.addColorStop(0, th.a);
  g.addColorStop(1, th.b);
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);

  S.els.forEach((e) => {
    x.save();
    x.globalAlpha = e.opacity ?? 1;
    const hh = elH(e);
    x.translate(e.x + e.w / 2, e.y + hh / 2);
    x.rotate(((e.rot || 0) * Math.PI) / 180);
    x.translate(-e.w / 2, -hh / 2);
    if (e.type === "rect") {
      x.fillStyle = col(e);
      rr(x, 0, 0, e.w, e.h, e.radius || 0);
      x.fill();
    } else if (e.type === "img" && IM[e.k]) {
      const im = IM[e.k].img,
        iw = im.naturalWidth,
        ih = im.naturalHeight;
      rr(x, 0, 0, e.w, e.h, e.r || 0);
      x.clip();
      const s =
        e.fit === "contain"
          ? Math.min(e.w / iw, e.h / ih)
          : Math.max(e.w / iw, e.h / ih);
      x.drawImage(im, (e.w - iw * s) / 2, (e.h - ih * s) / 2, iw * s, ih * s);
    } else if (e.type === "text") {
      x.fillStyle = col(e);
      x.font = fontStr(e, e.size);
      x.textBaseline = "middle";
      x.textAlign = e.align || "left";
      const lh = e.size * (e.lh || 1.2),
        px = e.align === "center" ? e.w / 2 : e.align === "right" ? e.w : 0;
      wrap(x, e.text, e.w).forEach((l, i) => x.fillText(l, px, i * lh + lh / 2));
    }
    x.restore();
  });
  return c;
}

async function download() {
  if (!S.els.length) return toast("Nothing to download yet", "err");
  await Promise.all(
    ['400 40px "Bebas Neue"', '400 40px "DM Sans"', '700 40px "DM Sans"'].map(
      (f) => document.fonts.load(f),
    ),
  );
  render(1).toBlob((b) => {
    if (!b) return toast("Could not create the image", "err");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b);
    a.download = "poster-" + Date.now() + ".png";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast("Poster downloaded · 1080 × 1350", "ok");
  }, "image/png");
}
