"use strict";
/* ═══ panels.js — bottom tray: edit panel, themes, version history ═══ */

const tray = $("#tray");

function setTray(n, force) {
  const open =
    !!n &&
    (force || !(tray.classList.contains("show") && tray.dataset.p === n));
  tray.dataset.p = open ? n : "";
  tray.classList.toggle("show", open);
  $$(".panel").forEach((p) =>
    p.classList.toggle("on", open && p.id === "p-" + n),
  );
  $$(".nb[data-t]").forEach((b) =>
    b.classList.toggle("on", open && b.dataset.t === n),
  );
}
$$(".nb[data-t]").forEach((b) => (b.onclick = () => setTray(b.dataset.t)));

/* ── edit panel ── */
function renderEdit() {
  const e = cur(),
    el = $("#p-edit");
  if (!e) {
    el.innerHTML =
      '<div class="empty">Tap anything on the poster to edit it. Use “Text” or “Image” below to add more.</div>';
    return;
  }
  const seg = (id, opts, v) =>
    `<div class="seg" id="${id}">${opts.map(([k, t]) => `<button type="button" data-k="${k}" class="${v === k ? "on" : ""}">${t}</button>`).join("")}</div>`;
  let h = "";
  if (e.type === "text")
    h += `<textarea id="f-text" rows="2" aria-label="Text"></textarea>
   <div class="row"><label>Size<input type="range" id="f-size" min="20" max="420" value="${Math.round(e.size)}"></label><label>Color<input type="color" id="f-col" value="${col(e)}"></label></div>
   ${seg(
     "f-align",
     [
       ["left", "Left"],
       ["center", "Center"],
       ["right", "Right"],
     ],
     e.align,
   )}
   ${seg(
     "f-font",
     [
       ["d", "Display"],
       ["c", "Clean"],
       ["b", "Bold"],
     ],
     e.font === "Bebas Neue" ? "d" : e.weight >= 700 ? "b" : "c",
   )}`;
  else if (e.type === "img")
    h += `${seg(
      "f-fit",
      [
        ["cover", "Fill frame"],
        ["contain", "Fit inside"],
      ],
      e.fit || "cover",
    )}
   <div class="row"><label>Corners<input type="range" id="f-rad" min="0" max="300" value="${e.r || 0}"></label></div>
   <div class="row"><label>Opacity<input type="range" id="f-op" min="10" max="100" value="${Math.round((e.opacity ?? 1) * 100)}"></label></div>`;
  else
    h += `<div class="row"><label>Color<input type="color" id="f-col" value="${col(e)}"></label><label>Opacity<input type="range" id="f-op" min="5" max="100" value="${Math.round((e.opacity ?? 1) * 100)}"></label></div>`;
  h += `<div class="acts"><button class="btn" data-a="front">Bring forward</button><button class="btn" data-a="back">Send back</button><button class="btn" data-a="dup">Duplicate</button><button class="btn del" data-a="del">Delete</button></div>`;
  el.innerHTML = h;
  if (e.type === "text") $("#f-text").value = e.text;
}

$("#p-edit").addEventListener("input", (ev) => {
  const e = cur(),
    t = ev.target;
  if (!e) return;
  if (t.id === "f-text") e.text = t.value;
  else if (t.id === "f-size") e.size = +t.value;
  else if (t.id === "f-col") {
    e.color = t.value;
    e.custom = true;
  } else if (t.id === "f-rad") e.r = +t.value;
  else if (t.id === "f-op") e.opacity = +t.value / 100;
  renderPoster();
});

$("#p-edit").addEventListener("click", (ev) => {
  const e = cur();
  if (!e) return;
  const b = ev.target.closest("button");
  if (!b) return;
  const seg = b.closest(".seg"),
    i = S.els.indexOf(e);
  if (seg) {
    const k = b.dataset.k;
    if (seg.id === "f-align") e.align = k;
    else if (seg.id === "f-fit") e.fit = k;
    else if (seg.id === "f-font") {
      e.font = k === "d" ? "Bebas Neue" : "DM Sans";
      e.weight = k === "b" ? 700 : 400;
    }
    renderPoster();
    renderEdit();
    return;
  }
  const a = b.dataset.a;
  if (a === "front" && i < S.els.length - 1)
    [S.els[i], S.els[i + 1]] = [S.els[i + 1], S.els[i]];
  else if (a === "back" && i > 0)
    [S.els[i], S.els[i - 1]] = [S.els[i - 1], S.els[i]];
  else if (a === "dup") {
    const c = { ...e, id: id(), x: e.x + 40, y: e.y + 40 };
    S.els.push(c);
    sel = c.id;
  } else if (a === "del") {
    S.els.splice(i, 1);
    sel = null;
    setTray(null);
  }
  renderPoster();
  renderEdit();
});

/* ── themes ── */
function renderThemes() {
  $("#themes").innerHTML = THEMES.map(
    (t, i) =>
      `<button class="sw ${i === S.theme ? "on" : ""}" data-i="${i}" type="button"><i style="background:linear-gradient(${t.ang}deg,${t.a},${t.b});box-shadow:inset 0 -14px 0 -6px ${t.ac}"></i>${t.n}</button>`,
  ).join("");
}
$("#themes").addEventListener("click", (ev) => {
  const b = ev.target.closest(".sw");
  if (!b) return;
  S.theme = +b.dataset.i;
  renderPoster();
  renderThemes();
  renderEdit();
});

/* ── version history ── */
function renderHist() {
  $("#hist").innerHTML = VERS.length
    ? VERS.map(
        (v, i) =>
          `<button class="vh" data-i="${i}" type="button"><img src="${v.th}" alt="">${v.label}</button>`,
      ).join("")
    : '<div class="empty">Generate a poster and every earlier version is saved here. Tap one to bring it back.</div>';
}
$("#hist").addEventListener("click", (ev) => {
  const b = ev.target.closest(".vh");
  if (!b) return;
  const v = VERS[+b.dataset.i];
  snap("Before restore");
  S.theme = v.s.theme;
  S.els = JSON.parse(JSON.stringify(v.s.els));
  sel = null;
  renderAll();
  toast("Restored “" + v.label + "”", "ok");
});

function snap(label) {
  const c = render(0.2); /* render() lives in export.js */
  VERS.unshift({
    label,
    s: JSON.parse(JSON.stringify(S)),
    th: c.toDataURL("image/jpeg", 0.7),
  });
  VERS = VERS.slice(0, 12);
  renderHist();
}

function renderAll() {
  renderPoster();
  renderEdit();
  renderThemes();
  renderHist();
}
