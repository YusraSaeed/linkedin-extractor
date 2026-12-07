// -------------------- LinkedIn Company "About" scraper --------------------
function getOrganization(document, savedUrl = "") {
  // ---------- helpers ----------
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const randBetween = (min, max) =>
    Math.floor(Math.random() * (max - min + 1)) + min;
  const wait = (min, max) => sleep(randBetween(min, max));
  const $  = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));
  const raw = (el) => (el?.innerText || el?.textContent || "").replace(/\s+/g, " ").trim();
  const undupeString = (s) => {
    if (!s) return s;
    const t = s.trim();
    const mid = Math.floor(t.length / 2);
    if (t.length > 4 && t.slice(0, mid).trim() === t.slice(-mid).trim()) {
      return t.slice(0, mid).trim();
    }
    const m = t.match(/^(.+?)\s+\1$/);
    return m ? m[1] : t;
  };
  const unique = (arr) =>
    Array.from(new Set(arr.map(v => (v ?? "").trim()))).filter(Boolean);
  // ----------- location helpers (city / stateOrProvince / country) ----------
  const normalizeToken = (s) =>
    (s || "").toLowerCase().replace(/\./g, "").trim();
  // some common countries + synonyms
  const COUNTRY_MAP = {
    "united states": "United States",
    "united states of america": "United States",
    "usa": "United States",
    "us": "United States",
    "u s": "United States",
    "u s a": "United States",
    "united kingdom": "United Kingdom",
    "uk": "United Kingdom",
    "england": "United Kingdom",
    "scotland": "United Kingdom",
    "wales": "United Kingdom",
    "northern ireland": "United Kingdom",
    "australia": "Australia",
    "australian": "Australia",
    "canada": "Canada",
    "india": "India",
    "pakistan": "Pakistan",
    "germany": "Germany",
    "france": "France",
    "spain": "Spain",
    "italy": "Italy",
    "netherlands": "Netherlands",
    "ireland": "Ireland",
    "new zealand": "New Zealand",
    "singapore": "Singapore",
    "hong kong": "Hong Kong SAR",
    "china": "China",
    "japan": "Japan",
    "brazil": "Brazil",
    "mexico": "Mexico",
    "south africa": "South Africa",
    "uae": "United Arab Emirates",
    "united arab emirates": "United Arab Emirates",
    "switzerland": "Switzerland",
    "sweden": "Sweden",
    "norway": "Norway",
    "denmark": "Denmark",
    "finland": "Finland",
  };
  // states / provinces / counties (names + abbreviations) mapped to country
  const REGION_MAP = {
    // ---------- US states ----------
    "alabama":              { stateOrProvince: "Alabama",              country: "United States" },
    "al":                   { stateOrProvince: "Alabama",              country: "United States" },
    "alaska":               { stateOrProvince: "Alaska",               country: "United States" },
    "ak":                   { stateOrProvince: "Alaska",               country: "United States" },
    "arizona":              { stateOrProvince: "Arizona",              country: "United States" },
    "az":                   { stateOrProvince: "Arizona",              country: "United States" },
    "arkansas":             { stateOrProvince: "Arkansas",             country: "United States" },
    "ar":                   { stateOrProvince: "Arkansas",             country: "United States" },
    "california":           { stateOrProvince: "California",           country: "United States" },
    "ca":                   { stateOrProvince: "California",           country: "United States" },
    "colorado":             { stateOrProvince: "Colorado",             country: "United States" },
    "co":                   { stateOrProvince: "Colorado",             country: "United States" },
    "connecticut":          { stateOrProvince: "Connecticut",          country: "United States" },
    "ct":                   { stateOrProvince: "Connecticut",          country: "United States" },
    "delaware":             { stateOrProvince: "Delaware",             country: "United States" },
    "de":                   { stateOrProvince: "Delaware",             country: "United States" },
    "florida":              { stateOrProvince: "Florida",              country: "United States" },
    "fl":                   { stateOrProvince: "Florida",              country: "United States" },
    "georgia":              { stateOrProvince: "Georgia",              country: "United States" },
    "ga":                   { stateOrProvince: "Georgia",              country: "United States" },
    "hawaii":               { stateOrProvince: "Hawaii",               country: "United States" },
    "hi":                   { stateOrProvince: "Hawaii",               country: "United States" },
    "idaho":                { stateOrProvince: "Idaho",                country: "United States" },
    "id":                   { stateOrProvince: "Idaho",                country: "United States" },
    "illinois":             { stateOrProvince: "Illinois",             country: "United States" },
    "il":                   { stateOrProvince: "Illinois",             country: "United States" },
    "indiana":              { stateOrProvince: "Indiana",              country: "United States" },
    "in":                   { stateOrProvince: "Indiana",              country: "United States" },
    "iowa":                 { stateOrProvince: "Iowa",                 country: "United States" },
    "ia":                   { stateOrProvince: "Iowa",                 country: "United States" },
    "kansas":               { stateOrProvince: "Kansas",               country: "United States" },
    "ks":                   { stateOrProvince: "Kansas",               country: "United States" },
    "kentucky":             { stateOrProvince: "Kentucky",             country: "United States" },
    "ky":                   { stateOrProvince: "Kentucky",             country: "United States" },
    "louisiana":            { stateOrProvince: "Louisiana",            country: "United States" },
    "la":                   { stateOrProvince: "Louisiana",            country: "United States" },
    "maine":                { stateOrProvince: "Maine",                country: "United States" },
    "me":                   { stateOrProvince: "Maine",                country: "United States" },
    "maryland":             { stateOrProvince: "Maryland",             country: "United States" },
    "md":                   { stateOrProvince: "Maryland",             country: "United States" },
    "massachusetts":        { stateOrProvince: "Massachusetts",        country: "United States" },
    "ma":                   { stateOrProvince: "Massachusetts",        country: "United States" },
    "michigan":             { stateOrProvince: "Michigan",             country: "United States" },
    "mi":                   { stateOrProvince: "Michigan",             country: "United States" },
    "minnesota":            { stateOrProvince: "Minnesota",            country: "United States" },
    "mn":                   { stateOrProvince: "Minnesota",            country: "United States" },
    "mississippi":          { stateOrProvince: "Mississippi",          country: "United States" },
    "ms":                   { stateOrProvince: "Mississippi",          country: "United States" },
    "missouri":             { stateOrProvince: "Missouri",             country: "United States" },
    "mo":                   { stateOrProvince: "Missouri",             country: "United States" },
    "montana":              { stateOrProvince: "Montana",              country: "United States" },
    "mt":                   { stateOrProvince: "Montana",              country: "United States" },
    "nebraska":             { stateOrProvince: "Nebraska",             country: "United States" },
    "ne":                   { stateOrProvince: "Nebraska",             country: "United States" },
    "nevada":               { stateOrProvince: "Nevada",               country: "United States" },
    "nv":                   { stateOrProvince: "Nevada",               country: "United States" },
    "new hampshire":        { stateOrProvince: "New Hampshire",        country: "United States" },
    "nh":                   { stateOrProvince: "New Hampshire",        country: "United States" },
    "new jersey":           { stateOrProvince: "New Jersey",           country: "United States" },
    "nj":                   { stateOrProvince: "New Jersey",           country: "United States" },
    "new mexico":           { stateOrProvince: "New Mexico",           country: "United States" },
    "nm":                   { stateOrProvince: "New Mexico",           country: "United States" },
    "new york":             { stateOrProvince: "New York",             country: "United States" },
    "ny":                   { stateOrProvince: "New York",             country: "United States" },
    "north carolina":       { stateOrProvince: "North Carolina",       country: "United States" },
    "nc":                   { stateOrProvince: "North Carolina",       country: "United States" },
    "north dakota":         { stateOrProvince: "North Dakota",         country: "United States" },
    "nd":                   { stateOrProvince: "North Dakota",         country: "United States" },
    "ohio":                 { stateOrProvince: "Ohio",                 country: "United States" },
    "oh":                   { stateOrProvince: "Ohio",                 country: "United States" },
    "oklahoma":             { stateOrProvince: "Oklahoma",             country: "United States" },
    "ok":                   { stateOrProvince: "Oklahoma",             country: "United States" },
    "oregon":               { stateOrProvince: "Oregon",               country: "United States" },
    "or":                   { stateOrProvince: "Oregon",               country: "United States" },
    "pennsylvania":         { stateOrProvince: "Pennsylvania",         country: "United States" },
    "pa":                   { stateOrProvince: "Pennsylvania",         country: "United States" },
    "rhode island":         { stateOrProvince: "Rhode Island",         country: "United States" },
    "ri":                   { stateOrProvince: "Rhode Island",         country: "United States" },
    "south carolina":       { stateOrProvince: "South Carolina",       country: "United States" },
    "sc":                   { stateOrProvince: "South Carolina",       country: "United States" },
    "south dakota":         { stateOrProvince: "South Dakota",         country: "United States" },
    "sd":                   { stateOrProvince: "South Dakota",         country: "United States" },
    "tennessee":            { stateOrProvince: "Tennessee",            country: "United States" },
    "tn":                   { stateOrProvince: "Tennessee",            country: "United States" },
    "texas":                { stateOrProvince: "Texas",                country: "United States" },
    "tx":                   { stateOrProvince: "Texas",                country: "United States" },
    "utah":                 { stateOrProvince: "Utah",                 country: "United States" },
    "ut":                   { stateOrProvince: "Utah",                 country: "United States" },
    "vermont":              { stateOrProvince: "Vermont",              country: "United States" },
    "vt":                   { stateOrProvince: "Vermont",              country: "United States" },
    "virginia":             { stateOrProvince: "Virginia",             country: "United States" },
    "va":                   { stateOrProvince: "Virginia",             country: "United States" },
    "washington":           { stateOrProvince: "Washington",           country: "United States" },
    "wa":                   { stateOrProvince: "Washington",           country: "United States" },
    "west virginia":        { stateOrProvince: "West Virginia",        country: "United States" },
    "wv":                   { stateOrProvince: "West Virginia",        country: "United States" },
    "wisconsin":            { stateOrProvince: "Wisconsin",            country: "United States" },
    "wi":                   { stateOrProvince: "Wisconsin",            country: "United States" },
    "wyoming":              { stateOrProvince: "Wyoming",              country: "United States" },
    "wy":                   { stateOrProvince: "Wyoming",              country: "United States" },
    // ---------- Australian states/territories ----------
    "victoria":                     { stateOrProvince: "Victoria",                    country: "Australia" },
    "vic":                          { stateOrProvince: "Victoria",                    country: "Australia" },
    "new south wales":              { stateOrProvince: "New South Wales",             country: "Australia" },
    "nsw":                          { stateOrProvince: "New South Wales",             country: "Australia" },
    "queensland":                   { stateOrProvince: "Queensland",                  country: "Australia" },
    "qld":                          { stateOrProvince: "Queensland",                  country: "Australia" },
    "south australia":              { stateOrProvince: "South Australia",             country: "Australia" },
    "sa":                           { stateOrProvince: "South Australia",             country: "Australia" },
    "western australia":            { stateOrProvince: "Western Australia",           country: "Australia" },
    "wa (australia)":               { stateOrProvince: "Western Australia",           country: "Australia" },
    "wa australia":                 { stateOrProvince: "Western Australia",           country: "Australia" },
    "tasmania":                     { stateOrProvince: "Tasmania",                    country: "Australia" },
    "tas":                          { stateOrProvince: "Tasmania",                    country: "Australia" },
    "australian capital territory": { stateOrProvince: "Australian Capital Territory",country: "Australia" },
    "act":                          { stateOrProvince: "Australian Capital Territory",country: "Australia" },
    "northern territory":           { stateOrProvince: "Northern Territory",          country: "Australia" },
    "nt":                           { stateOrProvince: "Northern Territory",          country: "Australia" },
    // ---------- UK counties / regions (partial but covers common ones) ----------
    "somerset":           { stateOrProvince: "Somerset",           country: "United Kingdom" },
    "devon":              { stateOrProvince: "Devon",              country: "United Kingdom" },
    "lancashire":         { stateOrProvince: "Lancashire",         country: "United Kingdom" },
    "greater manchester": { stateOrProvince: "Greater Manchester", country: "United Kingdom" },
    "yorkshire":          { stateOrProvince: "Yorkshire",          country: "United Kingdom" },
    "west yorkshire":     { stateOrProvince: "West Yorkshire",     country: "United Kingdom" },
    "south yorkshire":    { stateOrProvince: "South Yorkshire",    country: "United Kingdom" },
    "north yorkshire":    { stateOrProvince: "North Yorkshire",    country: "United Kingdom" },
    "surrey":             { stateOrProvince: "Surrey",             country: "United Kingdom" },
    "kent":               { stateOrProvince: "Kent",               country: "United Kingdom" },
    "essex":              { stateOrProvince: "Essex",              country: "United Kingdom" },
    "hampshire":          { stateOrProvince: "Hampshire",          country: "United Kingdom" },
    "warwickshire":       { stateOrProvince: "Warwickshire",       country: "United Kingdom" },
    "gloucestershire":    { stateOrProvince: "Gloucestershire",    country: "United Kingdom" },
    "nottinghamshire":    { stateOrProvince: "Nottinghamshire",    country: "United Kingdom" },
    "leicestershire":     { stateOrProvince: "Leicestershire",     country: "United Kingdom" },
    "staffordshire":      { stateOrProvince: "Staffordshire",      country: "United Kingdom" },
    "merseyside":         { stateOrProvince: "Merseyside",         country: "United Kingdom" },
    "west midlands":      { stateOrProvince: "West Midlands",      country: "United Kingdom" },
    "oxfordshire":        { stateOrProvince: "Oxfordshire",        country: "United Kingdom" },
    "cambridgeshire":     { stateOrProvince: "Cambridgeshire",     country: "United Kingdom" },
    "buckinghamshire":    { stateOrProvince: "Buckinghamshire",    country: "United Kingdom" },
    "berkshire":          { stateOrProvince: "Berkshire",          country: "United Kingdom" },
    "worcestershire":     { stateOrProvince: "Worcestershire",     country: "United Kingdom" },
    "lincolnshire":       { stateOrProvince: "Lincolnshire",       country: "United Kingdom" },
    "durham":             { stateOrProvince: "Durham",             country: "United Kingdom" },
    "sussex":             { stateOrProvince: "Sussex",             country: "United Kingdom" },
    "east sussex":        { stateOrProvince: "East Sussex",        country: "United Kingdom" },
    "west sussex":        { stateOrProvince: "West Sussex",        country: "United Kingdom" },
    "greater london":     { stateOrProvince: "Greater London",     country: "United Kingdom" },
    "city of london":     { stateOrProvince: "Greater London",     country: "United Kingdom" },
    "london":             { stateOrProvince: "Greater London",     country: "United Kingdom" },
  };
  // Additional cricket-market regions (full names avoid abbreviation collisions).
  const extraRegions = {
    India: "Andhra Pradesh|Arunachal Pradesh|Assam|Bihar|Chhattisgarh|Goa|Gujarat|Haryana|Himachal Pradesh|Jharkhand|Karnataka|Kerala|Madhya Pradesh|Maharashtra|Manipur|Meghalaya|Mizoram|Nagaland|Odisha|Punjab|Rajasthan|Sikkim|Tamil Nadu|Telangana|Tripura|Uttar Pradesh|Uttarakhand|West Bengal|Delhi|New Delhi|Chandigarh|Jammu and Kashmir|Ladakh|Puducherry|Andaman and Nicobar Islands|Lakshadweep|Dadra and Nagar Haveli and Daman and Diu",
    Pakistan: "Sindh|Khyber Pakhtunkhwa|Balochistan|Islamabad Capital Territory|Gilgit-Baltistan|Azad Jammu and Kashmir|Punjab",
    Canada: "Alberta|British Columbia|Manitoba|New Brunswick|Newfoundland and Labrador|Nova Scotia|Ontario|Prince Edward Island|Quebec|Saskatchewan|Northwest Territories|Nunavut|Yukon",
    "South Africa": "Gauteng|Western Cape|Eastern Cape|Northern Cape|KwaZulu-Natal|Free State|Limpopo|Mpumalanga|North West",
    "United Arab Emirates": "Dubai|Abu Dhabi|Sharjah|Ajman|Fujairah|Ras Al Khaimah|Umm Al Quwain"
  };
  for (const [country, regions] of Object.entries(extraRegions)) {
    for (const region of regions.split("|")) {
      const key = normalizeToken(region);
      if (key === "punjab") continue; // shared by India and Pakistan
      if (!REGION_MAP[key]) REGION_MAP[key] = { stateOrProvince: region, country };
    }
  }
  Object.assign(COUNTRY_MAP, {
    "bangladesh": "Bangladesh", "sri lanka": "Sri Lanka", "afghanistan": "Afghanistan",
    "nepal": "Nepal", "zimbabwe": "Zimbabwe", "oman": "Oman", "qatar": "Qatar",
    "bahrain": "Bahrain", "kenya": "Kenya", "namibia": "Namibia",
    "west indies": "West Indies", "jamaica": "Jamaica", "barbados": "Barbados",
    "trinidad and tobago": "Trinidad and Tobago", "guyana": "Guyana",
    "saudi arabia": "Saudi Arabia"
  });
  const getCountryFromToken = (token) => {
    const k = normalizeToken(token);
    return COUNTRY_MAP[k] || "";
  };
  const getRegionFromToken = (token) => {
    const k = normalizeToken(token);
    if (REGION_MAP[k]) return REGION_MAP[k];
    return null;
  };
  const parseLocation = (loc) => {
    const norm = (loc || "").replace(/\s+/g, " ").trim();
    if (!norm) return { city: "", stateOrProvince: "", country: "" };
    const parts = norm.split(",").map(p => p.trim()).filter(Boolean);
    const result = { city: "", stateOrProvince: "", country: "" };
    if (!parts.length) return result;
    // Single-token location
    if (parts.length === 1) {
      const token = parts[0];
      const region = getRegionFromToken(token);
      const country = getCountryFromToken(token);
      if (region) {
        result.stateOrProvince = region.stateOrProvince;
        result.country = region.country;
      } else if (country) {
        result.country = country;
      } else {
        result.city = token;
      }
      return result;
    }
    // Two-part: usually "City, Region/Country"
    if (parts.length === 2) {
      const [p0, p1] = parts;
      const region = getRegionFromToken(p1);
      const countryFromP1 = getCountryFromToken(p1);
      result.city = p0;
      if (region) {
        result.stateOrProvince = region.stateOrProvince;
        result.country = region.country;
      } else if (countryFromP1) {
        result.country = countryFromP1;
      } else {
        // Unknown or ambiguous region: do not invent a country.
        result.stateOrProvince = p1;
      }
      return result;
    }
    // 3+ segments: assume "City, Region, Country"
    const first = parts[0];
    const last = parts[parts.length - 1];
    const secondLast = parts[parts.length - 2];
    const countryFromLast = getCountryFromToken(last);
    const regionFromSecondLast = getRegionFromToken(secondLast);
    result.city = first;
    if (countryFromLast) {
      result.country = countryFromLast;
      if (regionFromSecondLast && regionFromSecondLast.country === countryFromLast) {
        result.stateOrProvince = regionFromSecondLast.stateOrProvince;
      } else {
        result.stateOrProvince = secondLast;
      }
    } else {
      if (regionFromSecondLast) {
        result.stateOrProvince = regionFromSecondLast.stateOrProvince;
        result.country = regionFromSecondLast.country || last;
      } else {
        result.stateOrProvince = secondLast;
        result.country = last;
      }
    }
    return result;
  };
  // extract clean phone number from a text blob
  const extractPhoneNumber = (txt) => {
    if (!txt) return "";
    // matches things like +1 408-505-4065, (408) 505-4065, 408 505 4065, etc.
    const m = txt.match(/(\+?\d[\d\s().-]{6,}\d)/);
    return m ? m[1].trim() : "";
  };
  // convert "18K followers" / "377 associated members" -> "18000", "377"
  const parseNumberLike = (txt) => {
    const t = (txt || "").replace(/,/g, "");
    const m = t.match(/([\d.]+)\s*([KM])?/i);
    if (!m) return "";
    let num = parseFloat(m[1]);
    const suf = (m[2] || "").toUpperCase();
    if (suf === "K") num *= 1_000;
    if (suf === "M") num *= 1_000_000;
    return String(Math.round(num));
  };
  // ---------- HEADER: name + summary line ----------
  const nameEl = $(".org-top-card-summary__title");
  const name   = raw(nameEl);
  const infoItems = $$(".org-top-card-summary-info-list__info-item");
  const category  = raw(infoItems[0]) || "";
  const locationText = raw(infoItems[1]) || "";
  const followersText =
    infoItems.map(raw).find(t => /follower/i.test(t || "")) || "";
  const followersCount = parseNumberLike(followersText);
  let employeesCount =
    raw($(".org-top-card-summary-info-list__info-item-link span")) || "";
  // ---------- mutual connections ----------
  let mutualConnections =
    undupeString(
      raw($(".org-top-card-secondary-content__social-proof h2")) || ""
    ) || "";
  let mutualConnectionsCount = "";
  if (mutualConnections) {
    const t = mutualConnections.replace(/,/g, "");
    const others = t.match(/(\d+)\s+other\s+connections?/i);
    const total = t.match(/(\d+)\s+connections?/i);
    if (others) mutualConnectionsCount = String(Number(others[1]) + 1);
    else if (total) mutualConnectionsCount = total[1];
    else if (/\b(?:works?|follows?)\b/i.test(t)) mutualConnectionsCount = "1";
  }
  // ---------- OVERVIEW SECTION ----------
  const overviewSection = Array.from(document.querySelectorAll("section"))
    .find(sec => /overview/i.test(raw(sec.querySelector("h2")) || "")) || null;
  const overview =
    overviewSection ? $$("p", overviewSection).filter(p => !p.closest("dd")).map(p =>
      (p.textContent || p.innerText || "").replace(/\r\n?/g, "\n").replace(/[^\S\n]+/g, " ").trim()
    ).filter(Boolean).join("\n\n") : "";
  const getOverviewValue = (labelRe) => {
    if (!overviewSection) return "";
    const dts = $$("dt", overviewSection);
    for (const dt of dts) {
      const heading = raw(dt.querySelector("h3") || dt);
      if (labelRe.test(heading || "")) {
        let el = dt.nextElementSibling;
        while (el && el.tagName.toLowerCase() !== "dd") {
          el = el.nextElementSibling;
        }
        return raw(el);
      }
    }
    return "";
  };
  const getOverviewHref = (labelRe) => {
    if (!overviewSection) return "";
    const dts = $$("dt", overviewSection);
    for (const dt of dts) {
      const heading = raw(dt.querySelector("h3") || dt);
      if (labelRe.test(heading || "")) {
        let el = dt.nextElementSibling;
        while (el && el.tagName.toLowerCase() !== "dd") {
          el = el.nextElementSibling;
        }
        const a = el?.querySelector("a[href]");
        return a?.href || "";
      }
    }
    return "";
  };
  const websiteUrl    = getOverviewHref(/website/i);
  const website       = getOverviewValue(/website/i); // visible text (not exported)
  const verifiedPage  = getOverviewValue(/verified\s*page/i);
  const industry      = getOverviewValue(/industry/i);
  const founded       = getOverviewValue(/founded/i);
  const phoneRaw = getOverviewValue(/phone/i);
  const phone    = extractPhoneNumber(phoneRaw);
  // company size & associated members
  let companySizeRange = "";
  let associatedMembersText = "";
  let associatedMembersCount = "";
  if (overviewSection) {
    const dts = $$("dt", overviewSection);
    const sizeDt = dts.find(dt => /company\s*size/i.test(raw(dt) || ""));
    if (sizeDt) {
      let el = sizeDt.nextElementSibling;
      const dds = [];
      while (el && el.tagName.toLowerCase() === "dd") {
        dds.push(el);
        el = el.nextElementSibling;
      }
      if (dds[0]) companySizeRange = raw(dds[0]);              // "51-200 employees"
      if (dds[1]) {
        associatedMembersText = raw(dds[1]);                   // "377 associated members"
        associatedMembersCount = parseNumberLike(associatedMembersText);
      }
    }
  }
  const specialties = getOverviewValue(/specialties/i);
  const headquarters = getOverviewValue(/^headquarters$/i);
  const headerLocation = /followers?|employees/i.test(locationText) ? "" : locationText;
  const { city, stateOrProvince, country } = parseLocation(headquarters || headerLocation);
  employeesCount = companySizeRange || employeesCount;
  // Company URL: original marker, live page, or company navigation.
  const canonicalCompanyURL = (value) => {
    try {
      const u = new URL(value, "https://www.linkedin.com");
      if (!/^([a-z0-9-]+\.)?linkedin\.com$/i.test(u.hostname)) return "";
      const match = u.pathname.match(/^\/company\/([^/]+)(?:\/|$)/i);
      return match ? `https://www.linkedin.com/company/${match[1]}/` : "";
    } catch { return ""; }
  };
  const original = document.documentElement.innerHTML.match(/ORIGINAL_URL:\s*(https?:\/\/[^\s<"']+)/i);
  let companyURL = canonicalCompanyURL(original?.[1] || "") || canonicalCompanyURL(savedUrl);
  if (!companyURL) {
    const home = $$('a[href*="/company/"]').find(a =>
      /^home$/i.test(raw(a)) && canonicalCompanyURL(a.getAttribute("href")));
    companyURL = canonicalCompanyURL(home?.getAttribute("href") || "");
  }
  if (!companyURL) {
    const canonical = $('link[rel="canonical"]');
    companyURL = canonicalCompanyURL(canonical?.getAttribute("href") || "");
  }
  if (!companyURL) console.warn("Company URL not found; verify the saved page.");
  // ---------- RESULT ----------
  const result = {
    companyURL,
    name,
    category,
    city,
    stateOrProvince,
    country,
    followersCount,
    employeesCount,
    mutualConnections,
    mutualConnectionsCount,
    overview,
    websiteUrl,
    phone,
    founded,
    verifiedPage,
    associatedMembersCount,
    specialties
  };
  if (!name || !overviewSection || !companyURL) throw Error("Saved LinkedIn company About page not found or company URL missing");
  return result;
}
