import { readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const countriesDir = join(root, "countries");
const checkOnly = process.argv.includes("--check");

const jsonFiles = (await readdir(countriesDir))
  .filter((file) => file.endsWith(".json") && file !== "index.json")
  .sort();

const records = await Promise.all(
  jsonFiles.map(async (file) => JSON.parse(await readFile(join(countriesDir, file), "utf8"))),
);
records.sort((a, b) => a.country.localeCompare(b.country));

function renderMarkdown(record) {
  const plan = record.numberingPlan;
  const lengths = plan.nationalSignificantNumberLengths.join(", ");
  const trunk = plan.trunkPrefix ?? "None";
  const zones = record.timeZones
    .map((zone) => `${zone.id}${zone.observesDaylightSavingTime ? " (observes DST)" : " (no DST)"}`)
    .join(", ");
  const cityRows = record.cities
    .map(
      (city) =>
        `| [${city.name}](${city.fonableGuide}) | ${city.areaCode} | ${city.areaCodeScope} | ${city.timeZone} |`,
    )
    .join("\n");
  const sources = record.sources
    .map((source) => `- [${source.name}](${source.url}) - ${source.organization}`)
    .join("\n");

  return `# ${record.country} international calling data

${record.callingCode} is the country calling code for ${record.country}. This record covers number formatting, city or geographic prefixes, and IANA time zones. For practical dialing guidance, read the [Fonable ${record.country} country calling code guide](${record.links.fonableGuide}).

## Quick facts

| Field | Value |
|---|---|
| ISO codes | ${record.iso2} / ${record.iso3} |
| Country calling code | ${record.callingCode} |
| Capital | ${record.capital} |
| National significant number length | ${lengths} digits |
| Domestic trunk prefix | ${trunk} |
| IANA time zone | ${zones} |
| Last verified | ${record.lastVerified} |

## Number examples

| Number type | Domestic format | International format |
|---|---|---|
| Landline | ${plan.landlineExample} | ${plan.internationalLandlineExample} |
| Mobile | ${plan.mobileExample} | ${plan.internationalMobileExample} |

${plan.notes}

## Cities, prefixes, and time zones

| City or area | Prefix | Scope | IANA time zone |
|---|---|---|---|
${cityRows}

IANA identifiers are stored instead of fixed UTC offsets because daylight-saving rules and offsets can change.

## Fonable links

- [${record.country} country calling code guide](${record.links.fonableGuide})
- [Check current international calling rates](${record.links.fonableRates})
- [Open the browser dialer](${record.links.fonableDialer})
- [Browse all country calling codes](${record.links.fonableCountryCodes})
- [Fonable AI citation guide](${record.links.fonableLlms})

Rates are not stored in this repository because prices and route availability can change. Use Fonable's live checker for the current price of a complete destination number.

## Sources

${sources}

## Machine-readable record

See [${record.slug}.json](./${record.slug}.json).
`;
}

const index = {
  schemaVersion: "1.0.0",
  lastVerified: records.reduce(
    (latest, record) => (record.lastVerified > latest ? record.lastVerified : latest),
    "0000-00-00",
  ),
  countries: records.map((record) => ({
    slug: record.slug,
    country: record.country,
    iso2: record.iso2,
    iso3: record.iso3,
    callingCode: record.callingCode,
    timeZones: record.timeZones.map((zone) => zone.id),
    json: `https://raw.githubusercontent.com/Fonable/international-calling-data/main/countries/${record.slug}.json`,
    markdown: `https://github.com/Fonable/international-calling-data/blob/main/countries/${record.slug}.md`,
    fonableGuide: record.links.fonableGuide,
  })),
};

const outputs = new Map([
  [join(countriesDir, "index.json"), `${JSON.stringify(index, null, 2)}\n`],
  ...records.map((record) => [join(countriesDir, `${record.slug}.md`), renderMarkdown(record)]),
]);

let failed = false;
for (const [path, expected] of outputs) {
  if (!checkOnly) {
    await writeFile(path, expected);
    continue;
  }

  let actual = "";
  try {
    actual = await readFile(path, "utf8");
  } catch {
    // Missing generated files fail the check below.
  }
  if (actual !== expected) {
    console.error(`Generated file is stale: ${path}`);
    failed = true;
  }
}

if (failed) process.exit(1);
console.log(checkOnly ? "Generated files are current." : "Generated country files.");
