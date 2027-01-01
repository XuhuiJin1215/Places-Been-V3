# Places Been v3

A personal travel atlas: every trip, route and place on one globe.

## Preview
Open `index.html` in a browser (double-click works; no server needed).
On GitHub Pages, publish the repository root.

## After editing data
The site reads `assets/data.js`, which is generated from the CSV files in `data/`.

```
python build.py
```

The script checks that every id used in trips, journeys, visits and stays exists in `places.csv`, and writes nothing if it finds a problem.

## Layout
| Path | What it is |
|---|---|
| `data/*.csv` | The source of truth. See `data/README.md` for columns and conventions. |
| `build.py` | Bundles the CSVs into `assets/data.js`. Standard library only. |
| `index.html`, `assets/app.js`, `assets/style.css` | The site. |
| `assets/basemap.js` | Country shapes from Natural Earth (public domain), via the `world-atlas` package. |
| `assets/admin1.js` | Provinces, states and regions of visited countries, from Natural Earth, simplified. |
| `flags/` | Flag images, named by three-letter country code. |
| `vendor/` | MapLibre GL JS 5 (BSD-3-Clause). |

## How the site is organised
- **Journal**: one timeline by year. Inside a year each home is a small section; outings at home sit on the line and trips branch off it. A move is filed under the home it arrives at. Same-day trips are compact rows.
- **Places**: countries and cities, with a page for each country, city and site.
- **Stats**: totals, trips per year, distance by transport, top cities and countries.
- The year bar under the map filters everything. Selecting a trip limits the map to that trip's routes, places and shading.
- The interface is in English. Chinese names are kept in the data (`name_zh`) and the language toggle is switched off in `index.html` and `assets/app.js`.

## Look
A light atlas style: warm paper, tan land, terracotta accent, a serif for headings and the system sans for text. No font files are bundled.
Panel colours are set at the top of `assets/style.css`; map colours are in the map style inside `assets/app.js`.
Route colours (flight terracotta, train green, road ochre, ferry blue) were checked for colour-blind separation; flight and ferry lines are also dashed and dotted.

## Known limits
- Zoomed-in detail comes from OpenFreeMap vector tiles (OpenStreetMap data) and needs an internet connection. Offline, the map falls back to country outlines.
- Country and division outlines all come from one Natural Earth file (10m states and provinces), simplified once, so fills, borders and coastlines line up. Some division shapes are older than today's (Morocco still has its pre-2015 regions).
- Site coordinates are approximate (`coord_status = approx`) or placeholders near the city centre (`placeholder`).
- Ground routes are drawn as direct lines, not along real roads or railways.
- Data currently covers 1996 to 2015.

## Credits
Country and division shapes: Natural Earth (public domain). Map engine: MapLibre GL JS (BSD-3-Clause). Detail tiles: OpenFreeMap, with data from OpenMapTiles and OpenStreetMap contributors.
