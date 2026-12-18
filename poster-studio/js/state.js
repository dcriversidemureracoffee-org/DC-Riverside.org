"use strict";
/* ═══ state.js — constants, themes, shared state, text measuring ═══ */

const W = 1080,
  H = 1350,
  M = 80;

const THEMES = [
  { n: "Riverside", a: "#0a0f1e", b: "#1e2f5c", ink: "#e2e8f0", ac: "#60a5fa", ang: 160 },
  { n: "Golden hour", a: "#1c1204", b: "#4a3208", ink: "#fef9c3", ac: "#facc15", ang: 150 },
  { n: "Sunrise", a: "#f43f5e", b: "#f59e0b", ink: "#ffffff", ac: "#1e1b4b", ang: 135 },
  { n: "Forest", a: "#042f1c", b: "#166534", ink: "#ecfdf5", ac: "#34d399", ang: 165 },
  { n: "Royal", a: "#2e1065", b: "#6d28d9", ink: "#ffffff", ac: "#facc15", ang: 145 },
  { n: "Paper", a: "#f8fafc", b: "#dbe4f0", ink: "#0f172a", ac: "#2563eb", ang: 170 },
];

let _i = 0;
const id = () => "e" + Date.now().toString(36) + _i++;

const IM = {}; /* image store: key → {img, url} */

/* S = the poster document. sel = selected element id. z = zoom. */
let S = { theme: 0, els: [] },
  sel = null,
  z = 0.4,
  variant = -1,
  VERS = [];

const TH = () => THEMES[S.theme],
  cur = () => S.els.find((e) => e.id === sel);

const col = (e) =>
  e.custom && e.color ? e.color : e.role === "accent" ? TH().ac : TH().ink;

/* main DOM nodes */
const P = $("#poster"),
  stage = $("#stage"),
  sizer = $("#sizer");

/* text measuring (shared by layout engine and PNG export) */
const MC = document.createElement("canvas").getContext("2d");

function wrap(x, text, w) {
  const out = [];
  String(text || "")
    .split("\n")
    .forEach((p) => {
      let line = "";
      p.split(" ").forEach((wd) => {
        const t = line ? line + " " + wd : wd;
        if (line && x.measureText(t).width > w) {
          out.push(line);
          line = wd;
        } else line = t;
      });
      out.push(line);
    });
  return out;
}

const fontStr = (e, s) => `${e.weight || 400} ${s}px "${e.font || "DM Sans"}"`;

function wrapM(text, font, weight, size, w) {
  MC.font = `${weight} ${size}px "${font}"`;
  return wrap(MC, text, w);
}

function elH(e) {
  if (e.type !== "text") return e.h;
  MC.font = fontStr(e, e.size);
  return wrap(MC, e.text, e.w).length * e.size * (e.lh || 1.2);
}
