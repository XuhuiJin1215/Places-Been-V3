# Places Been: data

Five tables in UTF-8 CSV. IDs are lowercase slugs. Do not edit in Excel: it rewrites dates.
After any edit, run `python build.py` from the repository root.

| File | One row is |
|---|---|
| `places.csv` | A place at any level. |
| `stays.csv` | A period living or studying somewhere. |
| `trips.csv` | One trip away from where you were living. |
| `journeys.csv` | One leg of a trip. |
| `visits.csv` | One occasion at one place. |

## Columns

**places.csv**: `id, type, kind, name_en, name_zh, parent_id, city_id, lat, lng, coord_status`
- `type`: country, region, locality, area, site. `parent_id` links upward.
- `kind`: for sites, a rough category (landmark, museum, park, stadium, airport and so on).
- `city_id`: the city a locality is grouped into for counts and display. Blank means the locality is its own city.
- `coord_status`: verified (checked on OpenStreetMap), legacy (from the old site), approx, placeholder (near the city centre), todo.

**stays.csv**: `id, place_id, type, start, end, certainty, note`
- `type`: home, school, university. The journal shows homes by year. Schools and universities appear on the map among the sites, in their own colour, for the years attended. A college is filed under its university (`parent_id`). Workplaces are not recorded.

**trips.csv**: `id, origin_id, date, date_note, round_trip, certainty, note, name_en, name_zh`
- `round_trip`: mirror (return is the outbound reversed), explicit (return legs are listed), none.
- `name_en`, `name_zh`: optional titles. When blank, the site builds a title from the cities visited.

**journeys.csv**: `trip_id, seq, from_id, to_id, mode, date, note`
- `mode`: flight, train, road (car and bus are not distinguished), ferry, unknown.

**visits.csv**: `id, trip_id, place_id, date, recurring, purpose, certainty, note`
- A blank `trip_id` is an outing from home. A blank `date` inherits the trip's date.
- `recurring = yes`: repeated visits across the date window.
- `purpose`: tourism, personal, matchday, home, business.

## Dates
`YYYY`, `YYYY-MM`, `YYYY-MM-DD`, or a window `earliest~latest` when the exact time is unknown.
An open end is written `2015-12-25~`. For flights across time zones, the date is the departure date.

## Certainty
documented (ticket, photo, booking or other record), remembered, vague.

## Conventions
- **Localities.** A locality is the lowest self-standing settlement unit: a county-level unit in China (urban districts merged into the city proper), an incorporated city in the USA, a city or town in the UK, a municipality elsewhere. City-territories are kept whole.
- **Visited or not.** A locality counts as visited only on a purposeful stop. A place that appears in `journeys.csv` with no visit row is a transfer point: drawn on the route, not counted.
- **Ground transit.** Places only driven through are not recorded.
- **Homes.** A trip starts from the home of the time. Once a city stops being home, later returns are trips with visit purpose `home`.
- **Same-day trips.** A trip that leaves and returns on one date is shown as a compact row in the journal.
- **Returns during a long stay.** Short returns home inside one stay do not split the trip. They are kept as legs, with a visit to the home city of purpose `home`.
- **Sites in home cities.** Only deliberate outings are recorded.
- **Divisions.** A province or state counts through the localities actually visited, so a grouped city can reach into a second division.
- **Matches.** Dates and venues of football matches follow the separate Matchday project. The note holds the match number and fixture.

- Airports: every flight is joined to the city by a ground leg between the airport and the city centre, unless the airport was only a change of planes. Metro and other urban rail count as `train`.

## Privacy
This repository is public.
- Personal trips carry only `purpose = personal`. No reasons and no names of people are recorded.
- Notes hold travel facts only. Do not name the personal documents a date came from, and never enter identity or document numbers.
