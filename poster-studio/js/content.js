"use strict";
/* ═══ content.js — adding text boxes and images ═══ */

function addText() {
  const e = {
    id: id(),
    type: "text",
    x: 140,
    y: 520 + (S.els.length % 5) * 50,
    w: 800,
    rot: 0,
    text: "Your text here",
    size: 90,
    font: "Bebas Neue",
    weight: 400,
    lh: 1.2,
    align: "center",
    role: "ink",
  };
  S.els.push(e);
  sel = e.id;
  renderPoster();
  renderEdit();
  setTray("edit", true);
  const t = $("#f-text");
  if (t && matchMedia("(pointer:fine)").matches) {
    t.focus();
    t.select();
  }
}

/* reads a file, downsizes to max 1600px, stores it in IM, adds an img element */
function addImg(f) {
  return new Promise((res) => {
    const r = new FileReader();
    r.onerror = () => {
      toast("Could not read " + f.name, "err");
      res();
    };
    r.onload = () => {
      const im = new Image();
      im.onerror = () => {
        toast("Not a valid image", "err");
        res();
      };
      im.onload = () => {
        const s = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)),
          c = document.createElement("canvas");
        c.width = Math.round(im.naturalWidth * s);
        c.height = Math.round(im.naturalHeight * s);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        const url = c.toDataURL(
            f.type === "image/png" ? "image/png" : "image/jpeg",
            0.88,
          ),
          k = id(),
          i2 = new Image();
        i2.onload = () => {
          IM[k] = { img: i2, url };
          const w = Math.min(640, c.width * 1.5),
            h = (w * c.height) / c.width,
            n = S.els.length % 6;
          const e = {
            id: id(),
            type: "img",
            k,
            x: (W - w) / 2 + n * 20,
            y: Math.max(40, (H - h) / 2 - 80 + n * 20),
            w,
            h,
            rot: 0,
            r: 0,
            fit: "cover",
          };
          S.els.push(e);
          sel = e.id;
          res();
        };
        i2.src = url;
      };
      im.src = r.result;
    };
    r.readAsDataURL(f);
  });
}

$("#file").onchange = async () => {
  for (const f of $("#file").files) await addImg(f);
  $("#file").value = "";
  renderPoster();
  renderEdit();
  setTray("edit", true);
};
