"use strict";
/* ═══ core.js — login guard, tiny DOM helpers, toast, avatar ═══ */

const userName = localStorage.getItem("userName") || "";
if (!userName) location.href = "login.html";

const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];

/* fallback avatar: first letter on a dark tile */
function fb(n) {
  const c = ((n || "R").trim()[0] || "R").toUpperCase();
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 88 88'><rect width='88' height='88' fill='#1e293b'/><text x='44' y='58' font-size='40' text-anchor='middle' fill='#60a5fa' font-family='sans-serif'>${c}</text></svg>`,
    )
  );
}

/* Google Drive share link → direct image URL */
const lh3 = (u, w) => {
  if (!u) return "";
  const m = u.match(/[-\w]{25,}/);
  return m
    ? `https://lh3.googleusercontent.com/d/${m[0]}${w ? "=w" + w : ""}`
    : u;
};

function toast(m, t = "inf", d = 2600) {
  const e = document.createElement("div");
  e.className = "toast-msg " + t;
  e.textContent = m;
  $("#toast-area").appendChild(e);
  setTimeout(() => e.remove(), d);
}

(() => {
  const av = $("#user-avatar"),
    pic = localStorage.getItem("userPicLink");
  av.alt = userName;
  av.onerror = () => {
    av.onerror = null;
    av.src = fb("RC");
  };
  av.src = pic ? lh3(pic) : fb(userName);
})();
