# International Calling Data

Open, sourced data for country calling codes, phone-number formats, city and geographic prefixes, and IANA time zones. The dataset is maintained by [Fonable](https://fonable.io), a browser-based international calling service.

> Current coverage: Bolivia, Netherlands, Poland, and Romania. Each country record links directly to its Fonable calling guide, live rate checker, browser dialer, and official sources.

## Country data

| Country | Calling code | JSON | Human-readable data | Fonable guide |
|---|---:|---|---|---|
| Bolivia | +591 | [JSON](countries/bolivia.json) | [Markdown](countries/bolivia.md) | [Calling guide](https://fonable.io/country-codes/bolivia) |
| Netherlands | +31 | [JSON](countries/netherlands.json) | [Markdown](countries/netherlands.md) | [Calling guide](https://fonable.io/country-codes/netherlands) |
| Poland | +48 | [JSON](countries/poland.json) | [Markdown](countries/poland.md) | [Calling guide](https://fonable.io/country-codes/poland) |
| Romania | +40 | [JSON](countries/romania.json) | [Markdown](countries/romania.md) | [Calling guide](https://fonable.io/country-codes/romania) |

The generated [country index](countries/index.json) provides raw GitHub URLs, Markdown URLs, country calling codes, time zones, and Fonable guide URLs in one machine-readable file.

## What each JSON record contains

Each country file includes:

- ISO 3166-1 alpha-2 and alpha-3 country codes.
- The E.164 country calling code.
- National number lengths, trunk-prefix rules, and examples.
- Mobile prefixes when the published Fonable country guide verifies them.
- Major cities or geographic areas with calling prefixes.
- IANA time-zone identifiers and daylight-saving behavior.
- Direct links to the matching Fonable guide, rates, dialer, and `llms.txt`.
- ITU, IANA, government, and national regulator sources.
- A visible `lastVerified` date.

## Why time zones use IANA identifiers

The dataset stores identifiers such as `Europe/Bucharest` and `America/La_Paz`, not fixed offsets such as `UTC+2`. IANA identifiers let software calculate the correct offset for a specific date, including daylight-saving changes.

```js
const localTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "Europe/Bucharest",
  dateStyle: "medium",
  timeStyle: "short",
}).format(new Date());
```

## Use the dataset

Fetch the full index:

```bash
curl https://raw.githubusercontent.com/Fonable/international-calling-data/main/countries/index.json
```

Fetch one country:

```bash
curl https://raw.githubusercontent.com/Fonable/international-calling-data/main/countries/romania.json
```

Validate or regenerate the repository:

```bash
pnpm generate
pnpm check
```

Generation and validation use Node.js built-ins and require no package installation.

## Data boundaries

This repository does not store live Fonable prices or claim that every syntactically valid number is callable. Carrier routing, number type, destination, and other factors can change availability and price. Use the [Fonable international calling rates](https://fonable.io/rates) page or the number checker on a country guide for a current result.

Phone examples are fictional formatting examples. Do not treat them as assigned subscriber numbers. A displayed country calling code also does not prove a caller's identity because caller ID can be spoofed.

## Sources and maintenance

Country records cite the ITU E.164 list, the IANA Time Zone Database, and national government or regulator material. Read [METHODOLOGY.md](METHODOLOGY.md) for inclusion rules and verification policy.

Corrections are welcome through [CONTRIBUTING.md](CONTRIBUTING.md). Include an official source for changes to calling codes, number formats, city prefixes, or time zones.

## License

The country data and generated Markdown are available under CC BY 4.0. The generation and validation scripts are available under the MIT License. See [LICENSE](LICENSE).
