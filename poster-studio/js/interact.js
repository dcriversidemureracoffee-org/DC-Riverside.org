"use strict";
/* ═══ interact.js — select, drag, resize, rotate, Delete key ═══ */

stage.addEventListener("pointerdown", (ev) => {
  const n = ev.target.closest(".el");
  if (!n) {
    if (sel) {
      sel = null;
      renderPoster();
      renderEdit();
    }
    setTray(null);
    return;
  }
  const e = S.els.find((x) => x.id === n.dataset.id);
  if (!e) return;
  const mode = ev.target.classList.contains("rot")
    ? "rot"
    : ev.target.classList.contains("rs")
      ? "rs"
      : "mv";
  if (sel !== e.id) {
    sel = e.id;
    renderPoster();
    renderEdit();
  }
  setTray("edit", true);
  const node = P.querySelector(`[data-id="${e.id}"]`),
    sx = ev.clientX,
    sy = ev.clientY,
    o = { ...e },
    r = node.getBoundingClientRect(),
    cx = r.left + r.width / 2,
    cy = r.top + r.height / 2;

  const mv = (m) => {
    const dx = (m.clientX - sx) / z,
      dy = (m.clientY - sy) / z;
    if (mode === "mv") {
      e.x = o.x + dx;
      e.y = o.y + dy;
    } else if (mode === "rot") {
      let a = Math.round(
        (Math.atan2(m.clientY - cy, m.clientX - cx) * 180) / Math.PI + 90,
      );
      a = ((((a + 180) % 360) + 360) % 360) - 180;
      [-180, -90, 0, 90, 180].forEach((s) => {
        if (Math.abs(a - s) < 4) a = s; /* snap to right angles */
      });
      e.rot = a;
    } else {
      const a = ((o.rot || 0) * Math.PI) / 180,
        l = dx * Math.cos(a) + dy * Math.sin(a),
        k = dy * Math.cos(a) - dx * Math.sin(a),
        nw = Math.max(40, o.w + l);
      if (e.type === "text") {
        e.w = nw;
        e.size = Math.max(12, (o.size * nw) / o.w);
      } else if (e.type === "img") {
        e.w = nw;
        e.h = (o.h * nw) / o.w;
      } else {
        e.w = nw;
        e.h = Math.max(10, o.h + k);
      }
    }
    place(e, node);
  };
  const up = () => {
    removeEventListener("pointermove", mv);
    removeEventListener("pointerup", up);
    removeEventListener("pointercancel", up);
    renderEdit();
  };
  addEventListener("pointermove", mv);
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
});

addEventListener("keydown", (ev) => {
  if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if ((ev.key === "Delete" || ev.key === "Backspace") && sel) {
    S.els = S.els.filter((e) => e.id !== sel);
    sel = null;
    renderPoster();
    renderEdit();
  }
});
