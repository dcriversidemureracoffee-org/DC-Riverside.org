"use strict";
/* ═══ layout.js — the auto-layout engine ("Generate" button) ═══
   build(items, v) → new element list for layout variant v.
   With images there are 4 layouts (v % 4), without images 3 (v % 3). */

function build(items, v) {
  const imgs = items.filter((e) => e.type === "img"),
    tx = items.filter((e) => e.type === "text"),
    out = [];
  const title = tx.length
      ? tx.reduce((a, b) => (b.size > a.size ? b : a))
      : null,
    body = tx.filter((e) => e !== title);

  /* helpers: R = rectangle, I = place image, bar = accent bar, row = image strip */
  const R = (o) =>
    out.push({ type: "rect", rot: 0, role: "accent", id: id(), ...o });
  const I = (e, x, y, w, h, r = 0) =>
    out.push({ ...e, x, y, w, h, r, rot: 0, fit: "cover", opacity: 1 });
  const bar = (x, y) => R({ x, y, w: 120, h: 10, radius: 5 });
  const row = (l, y, h) => {
    const g = 16,
      w = (W - 2 * M - g * (l.length - 1)) / l.length;
    l.forEach((e, i) => I(e, M + i * (w + g), y, w, h, 18));
  };

  /* stack: fits title + body text into a box, returns the top y it used */
  function stack(x, y, w, h, al, anc, tmax, fc) {
    const tl = (s) =>
      wrapM(title.text, "Bebas Neue", 400, s, w).length * s * 1.1;
    let ts = 0;
    if (title) {
      ts = tmax;
      while (ts > 44 && tl(ts) > h * 0.5) ts -= 4;
    }
    const t0 = () => (title ? tl(ts) + 26 : 0),
      bl = (s) =>
        body.reduce(
          (a, b) => a + wrapM(b.text, "DM Sans", 400, s, w).length * s * 1.4 + 22,
          0,
        );
    let bs = 40;
    while (bs > 18 && t0() + bl(bs) > h) bs -= 2;
    const tot = t0() + bl(bs);
    let cy =
      anc === "top" ? y : anc === "bottom" ? y + h - tot : y + (h - tot) / 2;
    const top = cy;
    if (title) {
      out.push({
        ...title,
        x,
        y: cy,
        w,
        size: ts,
        font: "Bebas Neue",
        weight: 400,
        lh: 1.1,
        align: al,
        rot: 0,
        role: "ink",
        custom: !!fc,
        color: fc,
      });
      cy += tl(ts) + 26;
    }
    body.forEach((b, i) => {
      const n = wrapM(b.text, "DM Sans", 400, bs, w).length,
        acc = i === 0 && !!title && b.text.length < 60;
      out.push({
        ...b,
        x,
        y: cy,
        w,
        size: bs,
        font: "DM Sans",
        weight: acc ? 700 : 400,
        lh: 1.4,
        align: al,
        rot: 0,
        role: acc ? "accent" : "ink",
        custom: !acc && !!fc,
        color: fc,
      });
      cy += n * bs * 1.4 + 22;
    });
    return top;
  }

  if (imgs.length) {
    const L = v % 4;
    if (L === 0) {
      /* hero image on top, text below */
      const hh = imgs.length > 1 ? 620 : 760;
      I(imgs[0], 0, 0, W, hh);
      let ty = hh + 40;
      if (imgs.length > 1) {
        row(imgs.slice(1, 4), hh + 24, 190);
        ty = hh + 24 + 190 + 36;
      }
      bar(M, ty);
      stack(M, ty + 34, W - 2 * M, H - M - ty - 34, "left", "top", 150);
    } else if (L === 1) {
      /* full-bleed photo with a dark veil */
      I(imgs[0], 0, 0, W, H);
      R({ x: 0, y: 0, w: W, h: H, color: "#000", custom: true, opacity: 0.55 });
      if (imgs.length > 1) row(imgs.slice(1, 4), M, 190);
      const top = stack(M, 300, W - 2 * M, H - 300 - M, "left", "bottom", 170, "#ffffff");
      bar(M, top - 34);
    } else if (L === 2) {
      /* photo column + text column */
      const sw = 470,
        c = imgs.slice(0, 3),
        g = 14,
        h = (H - g * (c.length - 1)) / c.length,
        x = sw + 50;
      c.forEach((e, i) => I(e, 0, i * (h + g), sw, h));
      const top = stack(x, M, W - x - M, H - 2 * M, "left", "middle", 130);
      bar(x, top - 34);
    } else {
      /* collage grid + centred text */
      const c = imgs.slice(0, 4),
        n = c.length,
        w = W - 2 * M,
        hh = n === 1 ? 760 : 700,
        g = 16,
        cw = (w - g) / 2,
        rh = (hh - g) / 2;
      if (n === 1) I(c[0], M, M, w, hh, 28);
      else if (n === 2)
        c.forEach((e, i) => I(e, M + i * (cw + g), M, cw, hh, 28));
      else if (n === 3) {
        I(c[0], M, M, cw, hh, 28);
        I(c[1], M + cw + g, M, cw, rh, 28);
        I(c[2], M + cw + g, M + rh + g, cw, rh, 28);
      } else
        c.forEach((e, i) =>
          I(e, M + (i % 2) * (cw + g), M + (i >> 1) * (rh + g), cw, rh, 28),
        );
      const ty = M + hh + 50;
      stack(M, ty, w, H - M - ty, "center", "top", 150);
    }
  } else {
    const L = v % 3;
    if (L === 0) {
      R({ x: W - 460, y: -160, w: 640, h: 640, radius: 320, opacity: 0.2 });
      const top = stack(M, M, W - 2 * M, H - 2 * M, "left", "bottom", 230);
      bar(M, top - 36);
    } else if (L === 1) {
      bar(W / 2 - 60, M + 10);
      stack(M + 20, M + 60, W - 2 * M - 40, H - 2 * M - 120, "center", "middle", 240);
      bar(W / 2 - 60, H - M - 20);
    } else {
      R({ x: M, y: M, w: 14, h: H - 2 * M, radius: 7 });
      stack(M + 64, M, W - 2 * M - 64, H - 2 * M, "left", "middle", 220);
    }
  }
  return out;
}

async function generate() {
  if (!S.els.some((e) => e.type === "text" || e.type === "img"))
    return toast("Add some text or images first", "err");
  await Promise.all(
    ['400 40px "Bebas Neue"', '400 40px "DM Sans"', '700 40px "DM Sans"'].map(
      (f) => document.fonts.load(f),
    ),
  );
  const items = S.els.filter((e) => e.type !== "rect"),
    ni = items.filter((e) => e.type === "img").length;
  snap(variant < 0 ? "Your layout" : "Layout " + (variant + 1));
  variant++;
  S.els = build(items, variant);
  sel = null;
  setTray(null);
  renderAll();
  fit();
  $("#gl").textContent = "Regenerate";
  toast(
    ni > 4
      ? "Layout " + (variant + 1) + " · used the first 4 images"
      : "Layout " + (variant + 1) + " ready · tap Regenerate for another",
    "ok",
    3200,
  );
}
