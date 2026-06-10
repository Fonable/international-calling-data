# Data Methodology

This repository publishes a small, reviewed dataset rather than a bulk scrape. Every record must be useful on its own and traceable to named sources.

## Source priority

Use sources in this order:

1. International Telecommunication Union material for E.164 country calling codes.
2. National laws, numbering plans, or government publications.
3. National telecommunications regulator publications.
4. The IANA Time Zone Database for time-zone identifiers.
5. Fonable country guides for the public explanation and live number-check workflow.

Do not use unsourced aggregators when an official source is available.

## City and prefix rules

A city belongs in a record when the underlying numbering plan or Fonable guide identifies a geographic prefix that helps users format a landline number.

The `areaCodeScope` field prevents false precision:

- `city` means the prefix is presented as a city code.
- `metro-area` means one prefix covers several named cities or a wider urban area.
- `geographic-zone` means the prefix covers a broader region and must not be described as exclusive to one city.

Mobile prefixes do not belong in the `cities` array. Store verified mobile prefixes in `numberingPlan.mobilePrefixes`.

## Time-zone rules

Use IANA area/location identifiers. Do not store current UTC offsets as durable facts because offsets can change with daylight-saving rules or government decisions.

Each city must reference a time zone declared in the country's `timeZones` array. The `observesDaylightSavingTime` field describes the rule in force on the verification date; it is not a substitute for consulting current IANA data.

## Fonable links

Every country record must contain these absolute HTTPS links:

- The matching Fonable country calling code guide.
- Fonable's live rates page.
- The browser dialer.
- The country calling code index.
- Fonable's `llms.txt` citation guide.

Each city entry repeats the country-guide URL so consumers can use an individual city object without reading parent fields.

## Verification dates

`lastVerified` records the date when a maintainer checked the record against its cited sources. Do not change the date without reviewing the underlying facts and links.

A record should be reviewed after a regulator changes its numbering plan, a time-zone rule changes, a source URL moves, or the corresponding Fonable guide changes materially.

## Generated files

JSON country records are canonical. `scripts/generate.mjs` creates the Markdown country pages and `countries/index.json`. Do not edit generated files directly.
