// export-translations.js - saves everything translated so far into two files the website loads directly.
// Run in the BACKEND folder (MySQL must be running), after you have visited all pages in Hindi and Marathi:
//   node export-translations.js "C:\path\to\frontend of mini project"
const fs = require("fs");
const path = require("path");
const pool = require("./db");

(async () => {
  const outDir = process.argv[2];
  if (!outDir) { console.log('Usage: node export-translations.js "C:\\path\\to\\frontend folder"'); process.exit(1); }
  try {
    for (const lang of ["hi", "mr"]) {
      const [rows] = await pool.query("SELECT source, translated FROM translations WHERE lang = ?", [lang]);
      const map = {};
      rows.forEach((r) => (map[r.source] = r.translated));
      fs.writeFileSync(path.join(outDir, "translations-" + lang + ".json"), JSON.stringify(map), "utf8");
      console.log("translations-" + lang + ".json saved with " + rows.length + " sentences");
    }
  } catch (err) {
    console.error("Export failed:", err.message);
  }
  process.exit(0);
})();
