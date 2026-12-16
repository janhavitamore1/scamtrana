// whoisCheck.js
// Finds out how old a domain is using WHOIS data.
// Install first:  npm install whois-json

const whois = require("whois-json");

// Waits for the WHOIS lookup, but gives up after a few seconds
// so the website doesn't hang forever.
function lookupWithTimeout(domain, ms) {
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error("WHOIS lookup timed out")), ms)
  );
  return Promise.race([whois(domain), timeout]);
}

// Different registries name the "created" field differently,
// so we try a few common names and return the first one found.
function findCreatedDate(data) {
  const raw =
    data.creationDate ||
    data.createdDate ||
    data.created ||
    data.registrationDate ||
    data.domainRegistrationDate;

  if (!raw) return null;

  const date = new Date(Array.isArray(raw) ? raw[0] : raw);
  return isNaN(date.getTime()) ? null : date;
}

// Main function: returns the domain age and a risk level.
// <30 days = high, <180 days = medium, otherwise low.
async function getDomainAge(domain) {
  try {
    const data = await lookupWithTimeout(domain, 10000);
    const created = findCreatedDate(data);

    // WHOIS worked but has no usable date
    if (!created) {
      return {
        found: false,
        ageInDays: null,
        risk: "unknown",
        reason: "Registration date is hidden or not available.",
        createdDate: null,
      };
    }

    const ageInDays = Math.floor((Date.now() - created.getTime()) / 86400000);

    let risk = "low";
    let reason = `Domain is ${ageInDays} days old, which is well established.`;

    if (ageInDays < 30) {
      risk = "high";
      reason = `Domain was registered only ${ageInDays} days ago. Scam sites are often brand new.`;
    } else if (ageInDays < 180) {
      risk = "medium";
      reason = `Domain is fairly new (${ageInDays} days old).`;
    }

    return {
      found: true,
      ageInDays,
      risk,
      reason,
      createdDate: created.toISOString().split("T")[0], // e.g. 2024-05-17
    };
  } catch (error) {
    // Lookup failed (network error, timeout, unsupported domain ending, etc.)
    return {
      found: false,
      ageInDays: null,
      risk: "unknown",
      reason: "Could not look up domain registration details.",
      createdDate: null,
    };
  }
}

module.exports = { getDomainAge };