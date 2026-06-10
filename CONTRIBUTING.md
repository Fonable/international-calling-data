# Contributing

Corrections and new country records are welcome when they include reliable sources.

## Correct an existing record

1. Edit the canonical file in `countries/{country}.json`.
2. Cite an ITU, IANA, government, or national regulator URL in `sources`.
3. Set `lastVerified` to the date you checked every changed fact.
4. Run `pnpm generate`.
5. Run `pnpm check`.
6. Explain the factual change and source in the pull request.

## Add a country

Use an existing country JSON file as a structural example. Add only facts supported by the sources included in the record. Do not infer city prefixes from sample phone numbers or commercial directory listings.

A new record must include:

- ISO alpha-2 and alpha-3 codes.
- An E.164 country calling code with an ITU source.
- Number-length and trunk-prefix guidance.
- Domestic and international landline and mobile examples.
- At least one IANA time zone.
- Verified city or geographic prefixes.
- A matching public Fonable country guide.
- Official source links and a verification date.

## Writing rules

Keep descriptions factual and concise. Do not add keyword lists, unverified price comparisons, promotional claims, or copied paragraphs from third-party sources.
