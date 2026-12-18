"use strict";
/* ═══ zoom.js — zoom buttons, ctrl+wheel, pinch, fit-to-screen ═══ */

function applyZ() {
  sizer.style.width = W * z + "px";
  sizer.style.height = H * z + "px";
  P.style.transform = `scale(${z})`;
  P.style.setProperty("--z", z);
  $("#zl").textContent = Math.round(z * 100) + "%";
}

function setZ(nz, cx, cy) {
  nz = Math.min(3, Math.max(0.15, nz));
  const r = stage.getBoundingClientRect();
  cx = cx ?? r.left + r.width / 2;
  cy = cy ?? r.top + r.height / 2;
  const fx = (stage.scrollLeft + cx - r.left - sizer.offsetLeft) / z,
    fy = (stage.scrollTop + cy - r.top - sizer.offsetTop) / z;
  z = nz;
  applyZ();
  stage.scrollLeft = fx * z + sizer.offsetLeft - (cx - r.left);
  stage.scrollTop = fy * z + sizer.offsetTop - (cy - r.top);
}

function fit() {
  z = Math.min((stage.clientWidth - 32) / W, (stage.clientHeight - 32) / H);
  applyZ();
  stage.scrollLeft = 0;
  stage.scrollTop = 0;
}

$("#zi").onclick = () => setZ(z * 1.25);
$("#zo").onclick = () => setZ(z / 1.25);
$("#zf").onclick = fit;

stage.addEventListener(
  "wheel",
  (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      setZ(z * Math.exp(-e.deltaY * 0.0025), e.clientX, e.clientY);
    }
  },
  { passive: false },
);

/* two-finger pinch */
(() => {
  let d0 = 0,
    z0 = 1;
  const dist = (t) =>
    Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  stage.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length === 2) {
        d0 = dist(e.touches);
        z0 = z;
      }
    },
    { passive: true },
  );
  stage.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches.length === 2 && d0) {
        e.preventDefault();
        setZ(
          (z0 * dist(e.touches)) / d0,
          (e.touches[0].clientX + e.touches[1].clientX) / 2,
          (e.touches[0].clientY + e.touches[1].clientY) / 2,
        );
      }
    },
    { passive: false },
  );
  stage.addEventListener(
    "touchend",
    () => {
      d0 = 0;
    },
    { passive: true },
  );
})();

addEventListener("resize", () => {
  if (z < 0.15) fit();
});
