// typosquatDetector.js
// Checks if a domain looks like a fake copy of a well-known brand.

// Known brands: the keyword we look for + their real (official) domains
const KNOWN_BRANDS = [
  { name: "Amazon",     keyword: "amazon",    official: ["amazon.com", "amazon.in"] },
  { name: "Flipkart",   keyword: "flipkart",  official: ["flipkart.com"] },
  { name: "PayPal",     keyword: "paypal",    official: ["paypal.com"] },
  { name: "Google",     keyword: "google",    official: ["google.com", "google.co.in"] },
  { name: "HDFC Bank",  keyword: "hdfc",      official: ["hdfcbank.com"] },
  { name: "SBI",        keyword: "sbi",       official: ["sbi.co.in", "onlinesbi.sbi"] },
  { name: "ICICI Bank", keyword: "icici",     official: ["icicibank.com"] },
  { name: "Paytm",      keyword: "paytm",     official: ["paytm.com"] },
  { name: "PhonePe",    keyword: "phonepe",   official: ["phonepe.com"] },
  { name: "Instagram",  keyword: "instagram", official: ["instagram.com"] },
  { name: "Facebook",   keyword: "facebook",  official: ["facebook.com"] },
  { name: "WhatsApp",   keyword: "whatsapp",  official: ["whatsapp.com"] },
  { name: "Netflix",    keyword: "netflix",   official: ["netflix.com"] },
  { name: "Myntra",     keyword: "myntra",    official: ["myntra.com"] },
  { name: "IRCTC",      keyword: "irctc",     official: ["irctc.co.in"] },
];

// Levenshtein distance = minimum number of single-character edits
// (insert, delete, replace) needed to turn string a into string b.
function levenshtein(a, b) {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp = [];

  for (let i = 0; i < rows; i++) {
    dp[i] = [];
    for (let j = 0; j < cols; j++) {
      if (i === 0) dp[i][j] = j;
      else if (j === 0) dp[i][j] = i;
      else {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,       // delete
          dp[i][j - 1] + 1,       // insert
          dp[i - 1][j - 1] + cost // replace
        );
      }
    }
  }
  return dp[a.length][b.length];
}

// Returns the main name part of a domain.
// "www.amazon-offers.com" -> "amazon-offers", "shop.abc.co.in" -> "abc"
function getMainName(domain) {
  const parts = domain.replace(/^www\./, "").split(".");
  const secondLast = parts[parts.length - 2];
  const last = parts[parts.length - 1];

  // Handle endings like .co.in / .com.au
  const isDoubleTld =
    parts.length >= 3 &&
    ["co", "com", "org", "net", "gov", "ac"].includes(secondLast) &&
    last.length === 2;

  return isDoubleTld ? parts[parts.length - 3] : secondLast;
}

// Checks if the domain is exactly an official brand domain (or its subdomain).
// e.g. "www.amazon.in" and "smile.amazon.in" are official.
function isOfficialDomain(domain, brand) {
  return brand.official.some(
    (real) => domain === real || domain.endsWith("." + real)
  );
}

// Main function: decides if a domain looks like a fake brand site.
// Returns { suspicious, reason, matchedBrand? }
function checkTyposquat(inputDomain) {
  const domain = String(inputDomain).toLowerCase().trim();
  const mainName = getMainName(domain);

  if (!mainName) {
    return { suspicious: false, reason: "Could not read the domain name." };
  }

  // Split "amazon-offers" into ["amazon", "offers"] to check each word
  const tokens = mainName.split(/[^a-z0-9]+/).filter(Boolean);

  for (const brand of KNOWN_BRANDS) {
    // Real brand website -> safe, no need to check further
    if (isOfficialDomain(domain, brand)) {
      return {
        suspicious: false,
        reason: `This is the official ${brand.name} website.`,
        matchedBrand: brand.name,
      };
    }
  }

  for (const brand of KNOWN_BRANDS) {
    const key = brand.keyword;

    // 1) Substring match: brand name hidden inside the domain
    //    (short keywords like "sbi" must be a whole word to avoid false alarms)
    const hasSubstring =
      key.length >= 4 ? mainName.includes(key) : tokens.includes(key);

    if (hasSubstring) {
      return {
        suspicious: true,
        reason: `Domain contains the brand name "${brand.name}" but is not the official ${brand.name} website.`,
        matchedBrand: brand.name,
      };
    }

    // 2) Edit distance: spelling is 1-2 letters away from the brand
    //    (only 1 letter allowed for short keywords to reduce false alarms)
    const maxDistance = key.length >= 6 ? 2 : 1;
    if (key.length < 4) continue; // too short for edit-distance matching

    for (const word of [mainName, ...tokens]) {
      const distance = levenshtein(word, key);
      if (distance >= 1 && distance <= maxDistance) {
        return {
          suspicious: true,
          reason: `"${word}" looks like a misspelling of "${key}" (${distance} letter${distance > 1 ? "s" : ""} different).`,
          matchedBrand: brand.name,
        };
      }
    }
  }

  return { suspicious: false, reason: "No brand look-alike patterns found." };
}

module.exports = { checkTyposquat };