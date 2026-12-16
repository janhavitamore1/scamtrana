// patch-pages.js - adds the translator + SOS button to EVERY html page in one go.
// Usage:  node patch-pages.js "C:\path\to\your\frontend folder"
// Makes a .bak backup of each page first, removes the old i18n.js line, adds the new scripts.
const fs = require("fs");
const path = require("path");
const dir = process.argv[2];
if (!dir) { console.log('Usage: node patch-pages.js "C:\\path\\to\\frontend"'); process.exit(1); }

const TAGS = '    <script src="site-translate.js"></script>\n    <script src="sos-button.js"></script>\n  ';
fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith(".html")).forEach((f) => {
  const p = path.join(dir, f);
  let s = fs.readFileSync(p, "utf8");
  fs.writeFileSync(p + ".bak", s);
  s = s.replace(/[ \t]*<script[^>]*src=["'](?:[^"']*\/)?i18n\.js["'][^>]*><\/script>[ \t]*\r?\n?/gi, "");
  if (!s.includes("site-translate.js")) s = s.replace(/<\/body>/i, TAGS + "</body>");
  fs.writeFileSync(p, s);
  console.log("patched", f);
});
