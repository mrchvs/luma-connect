#!/usr/bin/env node
// Reads Google Search Console performance data straight from the official API.
// No dependencies: signs a service-account JWT with node:crypto.
//
// Usage:
//   GSC_KEY_FILE=~/.config/gsc/key.json node scripts/gsc-report.mjs [months=16]
//
// Optional env: GSC_SITE (default "sc-domain:lumacircle.co")
// The key file is a Google Cloud service-account JSON key. Keep it OUTSIDE the repo.

import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const SITE = process.env.GSC_SITE || "sc-domain:lumacircle.co";
const KEY_FILE = (process.env.GSC_KEY_FILE || "~/.config/gsc/key.json").replace(/^~/, os.homedir());
const MONTHS = Number(process.argv[2] || 16);

if (!fs.existsSync(KEY_FILE)) {
  console.error(`Key file not found: ${KEY_FILE}`);
  process.exit(1);
}
const key = JSON.parse(fs.readFileSync(path.resolve(KEY_FILE), "utf8"));

const b64 = (b) => Buffer.from(b).toString("base64url");

async function accessToken() {
  const now = Math.floor(Date.now() / 1000);
  const header = b64(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64(
    JSON.stringify({
      iss: key.client_email,
      scope: "https://www.googleapis.com/auth/webmasters.readonly",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  );
  const sig = crypto.createSign("RSA-SHA256").update(`${header}.${claim}`).sign(key.private_key, "base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${header}.${claim}.${sig}`,
    }),
  });
  const json = await res.json();
  if (!json.access_token) throw new Error(`Token error: ${JSON.stringify(json)}`);
  return json.access_token;
}

const iso = (d) => d.toISOString().slice(0, 10);
const end = new Date(Date.now() - 2 * 86400000); // Search Console data lags ~2 days
const start = new Date(end);
start.setMonth(start.getMonth() - MONTHS);

async function query(token, dimensions, rowLimit = 25, extra = {}) {
  const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(SITE)}/searchAnalytics/query`;
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ startDate: iso(start), endDate: iso(end), dimensions, rowLimit, ...extra }),
  });
  const json = await res.json();
  if (json.error) throw new Error(`${json.error.code} ${json.error.message}`);
  return json.rows || [];
}

const fmt = (r) =>
  `${String(r.clicks).padStart(5)} clicks  ${String(r.impressions).padStart(7)} impr  CTR ${(r.ctr * 100).toFixed(1).padStart(5)}%  pos ${r.position.toFixed(1).padStart(5)}`;

function section(title, rows, label = (r) => r.keys.join(" | ")) {
  console.log(`\n=== ${title} ===`);
  if (!rows.length) return console.log("(no data)");
  for (const r of rows) console.log(`${fmt(r)}   ${label(r)}`);
}

try {
  const token = await accessToken();
  console.log(`Site: ${SITE}\nPeriod: ${iso(start)} → ${iso(end)}`);
  section("By month", (await query(token, ["date"], 25000)).reduce((acc, r) => {
    const m = r.keys[0].slice(0, 7);
    const a = acc.find((x) => x.keys[0] === m) || acc[acc.push({ keys: [m], clicks: 0, impressions: 0, _pos: 0 }) - 1];
    a.clicks += r.clicks; a.impressions += r.impressions; a._pos += r.position * r.impressions;
    a.ctr = a.impressions ? a.clicks / a.impressions : 0; a.position = a.impressions ? a._pos / a.impressions : 0;
    return acc;
  }, []).sort((a, b) => a.keys[0].localeCompare(b.keys[0])));
  section("Top queries", await query(token, ["query"], 40));
  section("Top pages", await query(token, ["page"], 25));
  section("Query × page (top)", await query(token, ["query", "page"], 25));
  section("Countries", await query(token, ["country"], 10));
  section("Devices", await query(token, ["device"], 5));
} catch (e) {
  console.error(String(e.message || e));
  if (/403|permission/i.test(String(e.message))) {
    console.error(`\nThe service account (${key.client_email}) must be added as a user on the property in Search Console (Settings > Users and permissions).`);
  }
  process.exit(1);
}
