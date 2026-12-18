"use strict";
/* ═══ render.js — draws the poster into the DOM ═══ */

/* apply an element's data (position, size, style) to its DOM node */
function place(e, n) {
  const s = n.style;
  s.left = e.x + "px";
  s.top = e.y + "px";
  s.width = e.w + "px";
  s.transform = `rotate(${e.rot || 0}deg)`;
  s.opacity = e.opacity ?? 1;
  if (e.type === "img") {
    s.height = e.h + "px";
    s.borderRadius = (e.r || 0) + "px";
    s.overflow = "hidden";
    const i = n.querySelector("img");
    if (i) i.style.objectFit = e.fit || "cover";
  } else if (e.type === "rect") {
    s.height = e.h + "px";
    s.borderRadius = (e.radius || 0) + "px";
    s.background = col(e);
  } else {
    s.fontFamily = `"${e.font || "DM Sans"}",Impact,sans-serif`;
    s.fontWeight = e.weight || 400;
    s.fontSize = e.size + "px";
    s.lineHeight = e.lh || 1.2;
    s.textAlign = e.align || "left";
    s.color = col(e);
  }
}

function renderPoster() {
  const th = TH();
  P.style.background = `linear-gradient(${th.ang}deg,${th.a},${th.b})`;
  P.innerHTML = "";
  S.els.forEach((e) => {
    const n = document.createElement("div");
    n.className = "el " + e.type;
    n.dataset.id = e.id;
    if (e.type === "img") {
      const i = new Image();
      i.src = IM[e.k]?.url || "";
      i.draggable = false;
      n.appendChild(i);
    }
    if (e.type === "text") n.textContent = e.text;
    if (e.id === sel) {
      n.insertAdjacentHTML(
        "beforeend",
        '<i class="hd rot"></i><i class="hd rs"></i>',
      );
      n.classList.add("sel");
    }
    place(e, n);
    P.appendChild(n);
  });
}
