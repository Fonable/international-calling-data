import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const countriesDir = join(root, "countries");
const files = (await readdir(countriesDir))
  .filter((file) => file.endsWith(".json") && file !== "index.json")
  .sort();
const errors = [];
const seenIso2 = new Set();
const seenCallingCodes = new Set();

function assert(condition, message) {
  if (!condition) errors.push(message);
}

function isHttpsUrl(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

for (const file of files) {
  const record = JSON.parse(await readFile(join(countriesDir, file), "utf8"));
  const prefix = `${file}:`;
  const expectedGuide = `https://fonable.io/country-codes/${record.slug}`;
  const zoneIds = new Set(record.timeZones?.map((zone) => zone.id));

  assert(file === `${record.slug}.json`, `${prefix} filename must match slug`);
  assert(/^\d{4}-\d{2}-\d{2}$/.test(record.lastVerified), `${prefix} lastVerified must use YYYY-MM-DD`);
  assert(/^[A-Z]{2}$/.test(record.iso2), `${prefix} invalid ISO 3166-1 alpha-2 code`);
  assert(/^[A-Z]{3}$/.test(record.iso3), `${prefix} invalid ISO 3166-1 alpha-3 code`);
  assert(/^\+[1-9]\d{0,2}$/.test(record.callingCode), `${prefix} invalid E.164 country calling code`);
  assert(!seenIso2.has(record.iso2), `${prefix} duplicate ISO code ${record.iso2}`);
  assert(!seenCallingCodes.has(record.callingCode), `${prefix} duplicate calling code ${record.callingCode}`);
  seenIso2.add(record.iso2);
  seenCallingCodes.add(record.callingCode);

  assert(record.links?.fonableGuide === expectedGuide, `${prefix} guide must be ${expectedGuide}`);
  for (const [name, url] of Object.entries(record.links ?? {})) {
    assert(isHttpsUrl(url), `${prefix} links.${name} must be an HTTPS URL`);
    assert(url.startsWith("https://fonable.io/"), `${prefix} links.${name} must point to fonable.io`);
  }

  assert(record.timeZones?.length > 0, `${prefix} at least one IANA time zone is required`);
  for (const zone of record.timeZones ?? []) {
    assert(zone.id.includes("/"), `${prefix} ${zone.id} is not an IANA area/location identifier`);
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: zone.id }).format();
    } catch {
      assert(false, `${prefix} ${zone.id} is not supported as an IANA time zone`);
    }
  }

  const cityNames = new Set();
  for (const city of record.cities ?? []) {
    assert(!cityNames.has(city.name), `${prefix} duplicate city or area ${city.name}`);
    cityNames.add(city.name);
    assert(/^\d+$/.test(city.areaCode), `${prefix} ${city.name} has an invalid area code`);
    assert(zoneIds.has(city.timeZone), `${prefix} ${city.name} references an undeclared time zone`);
    assert(city.fonableGuide === expectedGuide, `${prefix} ${city.name} must link to its Fonable guide`);
  }

  const plan = record.numberingPlan ?? {};
  assert(plan.internationalLandlineExample?.startsWith(record.callingCode), `${prefix} landline example must start with ${record.callingCode}`);
  assert(plan.internationalMobileExample?.startsWith(record.callingCode), `${prefix} mobile example must start with ${record.callingCode}`);
  assert(new Set(plan.nationalSignificantNumberLengths ?? []).size === plan.nationalSignificantNumberLengths?.length, `${prefix} number lengths must be unique`);

  assert(record.sources?.length >= 2, `${prefix} at least two sources are required`);
  assert(record.sources?.some((source) => source.organization.includes("International Telecommunication Union")), `${prefix} ITU source is required`);
  assert(record.sources?.some((source) => source.organization.includes("Internet Assigned Numbers Authority")), `${prefix} IANA source is required`);
  for (const source of record.sources ?? []) {
    assert(isHttpsUrl(source.url), `${prefix} source ${source.name} must use HTTPS`);
  }
}

assert(files.length > 0, "At least one country record is required");
if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Validated ${files.length} country records.`);
