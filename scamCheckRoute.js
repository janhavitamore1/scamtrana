// scamCheckRoute.js
// Express route: POST /api/check-url
// Combines the typosquat check and WHOIS age check into one risk score.

const express = require("express");
const router = express.Router();

const { checkTyposquat } = require("./typosquatDetector");
const { getDomainAge } = require("./whoisCheck");

// Pulls the domain out of whatever the user pasted.
// "https://www.amazon-offers.com/deal?id=5" -> "amazon-offers.com"
// Returns null if it doesn't look like a real domain.
function extractDomain(input) {
  let text = String(input || "").trim();
  if (!text) return null;

  // Add https:// if the user pasted just "example.com"
  if (!/^[a-z]+:\/\//i.test(text)) text = "https://" + text;

  try {
    const hostname = new URL(text).hostname.toLowerCase().replace(/^www\./, "");

    // Must look like name.tld (letters, numbers, dashes, dots)
    const validDomain = /^([a-z0-9-]+\.)+[a-z]{2,}$/;
    return validDomain.test(hostname) ? hostname : null;
  } catch (error) {
    return null;
  }
}

// Turns a score into a verdict message.
function getVerdict(score) {
  if (score >= 60) return "High risk — likely a scam site";
  if (score >= 30) return "Caution advised";
  return "Looks safe";
}

// POST /api/check-url   body: { "url": "..." }
router.post("/api/check-url", async (req, res) => {
  const domain = extractDomain(req.body.url);

  if (!domain) {
    return res.status(400).json({ error: "Please enter a valid link, e.g. https://example.com" });
  }

  try {
    // Run both checks (typosquat is instant, WHOIS can take a few seconds)
    const typosquat = checkTyposquat(domain);
    const whois = await getDomainAge(domain);

    let score = 0;
    const reasons = [];

    // Typosquat check: +50
    if (typosquat.suspicious) {
      score += 50;
      reasons.push(typosquat.reason);
    }

    // WHOIS check: high +40, medium +20, unknown +10, low +0
    if (whois.risk === "high") score += 40;
    else if (whois.risk === "medium") score += 20;
    else if (whois.risk === "unknown") score += 10;

    if (whois.risk !== "low") reasons.push(whois.reason);

    // Nothing wrong found
    if (reasons.length === 0) {
      reasons.push("No warning signs found. The domain is well established and not a brand look-alike.");
    }

    score = Math.min(score, 100);

    res.json({
      domain,
      score,
      verdict: getVerdict(score),
      reasons,
      details: { typosquat, whois },
    });
  } catch (error) {
    console.error("check-url error:", error);
    res.status(500).json({ error: "Something went wrong while checking this link. Please try again." });
  }
});

module.exports = router;