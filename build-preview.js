/* Makes preview.html = the whole website in ONE file (css, scripts, logo inside).
   Handy for sending to someone to look at. Run:  node build-preview.js
   (The real website is index.html + the folders; you do not need preview.html to publish.) */
const fs = require("fs");
let h = fs.readFileSync("index.html", "utf8");
const b64 = (f) => "data:image/jpeg;base64," + fs.readFileSync(f).toString("base64");
h = h.replace(/<link rel="stylesheet" href="([^"]+)" \/>/g, (_, f) => `<style>${fs.readFileSync(f.split("?")[0], "utf8")}</style>`);
h = h.replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${fs.readFileSync(f.split("?")[0], "utf8")}</script>`);
h = h.replace(/(src|href)="assets\/(logo|favicon)\.jpg"/g, (_, a, n) => `${a}="${b64(`assets/${n}.jpg`)}"`);
fs.writeFileSync("preview.html", h);
console.log("preview.html written", Math.round(h.length / 1024) + " KB");
