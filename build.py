"""Bundle data/*.csv into assets/data.js so the site can be opened without a server.

Run after editing any CSV:   python build.py
Uses only the Python standard library.
"""
import csv, json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent
TABLES = ["places", "stays", "trips", "journeys", "visits"]


def read(name):
    with open(ROOT / "data" / f"{name}.csv", encoding="utf-8-sig", newline="") as f:
        return [{k: (v or "").strip() for k, v in row.items()} for row in csv.DictReader(f)]


def main():
    data = {t: read(t) for t in TABLES}
    ids = {p["id"] for p in data["places"]}
    trips = {t["id"] for t in data["trips"]}
    problems = []
    if len(ids) != len(data["places"]):
        problems.append("duplicate place id")
    for p in data["places"]:
        if p["parent_id"] and p["parent_id"] not in ids:
            problems.append(f"place {p['id']}: unknown parent {p['parent_id']}")
        if p["city_id"] and p["city_id"] not in ids:
            problems.append(f"place {p['id']}: unknown city {p['city_id']}")
    for t in data["trips"]:
        if t["origin_id"] not in ids:
            problems.append(f"trip {t['id']}: unknown origin {t['origin_id']}")
    for j in data["journeys"]:
        if j["trip_id"] not in trips:
            problems.append(f"journey: unknown trip {j['trip_id']}")
        for k in ("from_id", "to_id"):
            if j[k] not in ids:
                problems.append(f"journey in {j['trip_id']}: unknown place {j[k]}")
    for v in data["visits"]:
        if v["trip_id"] and v["trip_id"] not in trips:
            problems.append(f"visit {v['id']}: unknown trip {v['trip_id']}")
        if v["place_id"] not in ids:
            problems.append(f"visit {v['id']}: unknown place {v['place_id']}")
    for s in data["stays"]:
        if s["place_id"] not in ids:
            problems.append(f"stay {s['id']}: unknown place {s['place_id']}")
    if problems:
        print("Problems found, nothing written:")
        for p in problems:
            print("  -", p)
        sys.exit(1)
    out = ROOT / "assets" / "data.js"
    out.write_text("window.DATA=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print("Wrote", out.relative_to(ROOT), {t: len(data[t]) for t in TABLES})


if __name__ == "__main__":
    main()
