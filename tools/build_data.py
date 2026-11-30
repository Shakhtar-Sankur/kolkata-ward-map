"""Build the data files for the Kolkata Ward Map (current 144 wards)."""
import json, math, re, html, os, csv
from shapely.geometry import shape, mapping, LineString, Point
from shapely.ops import polygonize, unary_union
from shapely import set_precision

SRC = os.path.join(os.path.dirname(__file__), "src")
OUT = os.path.join(os.path.dirname(__file__), "site", "data")
os.makedirs(OUT, exist_ok=True)
KM2 = 111.32 * 110.57 * math.cos(math.radians(22.55))  # deg² → km² at Kolkata

# ---- boroughs (from the Corporation's navbox on Wikipedia) ----
page = open(os.path.join(SRC, "kmc_wiki.html"), errors="ignore").read()
txt = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", page)))
nav = txt[txt.find("Borough No. I "):txt.find("Related topics")]
borough = {}
for rom, nums in re.findall(r"Borough No\. ([IVX]+) ([\d ]+)", nav):
    for n in nums.split():
        borough[int(n)] = rom
assert sorted(borough) == list(range(1, 145)), "borough table must cover wards 1-144 exactly"

# ---- city boundary (OSM relation 9381363) ----
rel = json.load(open(os.path.join(SRC, "osm_kmc.json")))["elements"][0]
ring = [LineString([(p["lon"], p["lat"]) for p in m["geometry"]]) for m in rel["members"] if m["type"] == "way"]
city = unary_union(list(polygonize(unary_union(ring))))

# ---- wards 1-141 (DataMeet via OpenCity/Bharatlas) ----
feats = json.load(open(os.path.join(SRC, "wards141.geojson")))["features"]
wards = {}
for f in feats:
    n = int(str(f["properties"]["WARD"]).strip())
    g = shape(f["geometry"]).buffer(0)
    wards[n] = g if n not in wards else wards[n].union(g)
assert sorted(wards) == list(range(1, 142)), sorted(set(range(1, 142)) - set(wards))

# ---- Joka (wards 142-144 together): city minus wards 1-141 ----
rest = city.difference(unary_union(list(wards.values())).buffer(0.00025))
joka = max(getattr(rest, "geoms", [rest]), key=lambda g: g.area).buffer(0.00025).intersection(city)
joka = joka.difference(unary_union(list(wards.values())))

# ---- make the wards a clean partition: overlapping slivers go to the lower-numbered ward ----
taken = None
for n in sorted(wards):
    g = wards[n] if taken is None else wards[n].difference(taken)
    taken = wards[n] if taken is None else taken.union(wards[n])
    wards[n] = g.buffer(0)
joka = joka.difference(taken).buffer(0)

# ---- checks ----
report = {}
allw = list(wards.items())
ov = 0.0
for i in range(len(allw)):
    for j in range(i + 1, len(allw)):
        if allw[i][1].intersects(allw[j][1]):
            ov += allw[i][1].intersection(allw[j][1]).area
report["overlap_m2_total"] = round(ov * KM2 * 1e6)
union = unary_union([g for _, g in allw] + [joka])
report["city_km2"] = round(city.area * KM2, 2)
report["wards_union_km2"] = round(union.area * KM2, 2)
report["gap_km2"] = round(city.difference(union).area * KM2, 3)
report["outside_city_km2"] = round(union.difference(city).area * KM2, 3)


def clean(g, tol=0.000015):
    g = g.simplify(tol, preserve_topology=True)
    return set_precision(g, 1e-6)


out = []
for n, g in sorted(wards.items()):
    out.append({"type": "Feature", "id": n,
                "properties": {"ward": n, "label": str(n), "borough": borough[n],
                               "area_km2": round(g.area * KM2, 2)},
                "geometry": mapping(clean(g))})
out.append({"type": "Feature", "id": 142,
            "properties": {"ward": 142, "label": "142–144", "wards": [142, 143, 144], "borough": "XVI",
                           "area_km2": round(joka.area * KM2, 2), "joka": True},
            "geometry": mapping(clean(joka))})
# ---- 2011 Census (from ward pages citing the Census PCA) ----
BD = "০১২৩৪৫৬৭৮৯"
cen_path = os.path.join(os.path.dirname(__file__), "census.json")
cen = json.load(open(cen_path)) if os.path.exists(cen_path) else {}
for f in out:
    p = f["properties"]
    ws = p.get("wards", [p["ward"]])
    rows = [cen.get(str(w), {}) for w in ws]
    if all("pop" in r for r in rows) and rows:
        pop = sum(r["pop"] for r in rows)
        p["pop"] = pop
        p["density"] = round(pop / p["area_km2"])
        if all("male" in r for r in rows):
            m, fe = sum(r["male"] for r in rows), sum(r["female"] for r in rows)
            p["sexratio"] = round(fe * 1000 / m)
        if all("literates" in r and "under6" in r for r in rows):
            p["literacy"] = round(100 * sum(r["literates"] for r in rows) / sum(r["pop"] - r["under6"] for r in rows), 1)
report["census_wards"] = sum(1 for f in out if "pop" in f["properties"])
report["census_total_1_141"] = sum(f["properties"].get("pop", 0) for f in out if not f["properties"].get("joka"))

json.dump({"type": "FeatureCollection", "features": out}, open(os.path.join(OUT, "wards144.geojson"), "w"),
          separators=(",", ":"))

# label points inside each ward
from shapely.ops import polylabel
lab = []
for f in out:
    g = shape(f["geometry"])
    big = max(getattr(g, "geoms", [g]), key=lambda x: x.area)
    pt = polylabel(big, tolerance=0.00002)
    props = {k: f["properties"][k] for k in ("ward", "label", "borough")}
    props["label_bn"] = "".join(BD[int(c)] if c.isdigit() else c for c in props["label"])
    lab.append({"type": "Feature", "properties": props,
                "geometry": {"type": "Point", "coordinates": [round(pt.x, 6), round(pt.y, 6)]}})
json.dump({"type": "FeatureCollection", "features": lab}, open(os.path.join(OUT, "labels.geojson"), "w"),
          separators=(",", ":"))

# boroughs
bf = []
for rom in dict.fromkeys(borough[n] for n in range(1, 145)):
    parts = [wards[n] for n in range(1, 142) if borough[n] == rom] + ([joka] if rom == "XVI" else [])
    g = unary_union([p.buffer(0.00003) for p in parts]).buffer(-0.00003)
    bf.append({"type": "Feature", "properties": {"borough": rom,
               "wards": [n for n in range(1, 145) if borough[n] == rom]}, "geometry": mapping(clean(g, 0.00003))})
json.dump({"type": "FeatureCollection", "features": bf}, open(os.path.join(OUT, "boroughs.geojson"), "w"),
          separators=(",", ":"))

# city outline
json.dump({"type": "Feature", "properties": {}, "geometry": mapping(clean(city))},
          open(os.path.join(OUT, "city.geojson"), "w"), separators=(",", ":"))

# ---- public places from OpenStreetMap ----
CAT = {"school": "Education", "college": "Education", "university": "Education", "library": "Education",
       "hospital": "Health", "clinic": "Health", "police": "Safety", "fire_station": "Safety",
       "post_office": "Civic", "townhall": "Civic", "marketplace": "Market", "park": "Park"}
pts, polys = [], [(n, g) for n, g in wards.items()] + [(142, joka)]
for e in json.load(open(os.path.join(SRC, "osm_pois.json")))["elements"]:
    t = e.get("tags", {})
    kind = t.get("amenity") or t.get("leisure")
    c = e.get("center") or ({"lat": e["lat"], "lon": e["lon"]} if "lat" in e else None)
    if not c or kind not in CAT:
        continue
    p = Point(c["lon"], c["lat"])
    w = next((n for n, g in polys if g.contains(p)), None)
    if w is None:
        continue
    pts.append({"type": "Feature", "properties": {"kind": kind, "cat": CAT[kind], "name": t.get("name", ""),
                "ward": w}, "geometry": {"type": "Point", "coordinates": [round(c["lon"], 6), round(c["lat"], 6)]}})
json.dump({"type": "FeatureCollection", "features": pts}, open(os.path.join(OUT, "places.geojson"), "w"),
          separators=(",", ":"))
report["places"] = len(pts)

# ---- CSV ----
with open(os.path.join(OUT, "wards144.csv"), "w", newline="") as fh:
    w = csv.writer(fh)
    w.writerow(["ward", "borough", "area_km2", "population_2011", "density_per_km2", "literacy_pct", "women_per_1000_men", "note"])
    for f in out:
        p = f["properties"]
        w.writerow([p["label"], p["borough"], p["area_km2"], p.get("pop", ""), p.get("density", ""), p.get("literacy", ""), p.get("sexratio", ""),
                    "Joka: wards 142, 143 and 144 shown together" if p.get("joka") else ""])

# ---- the notified 209-ward schedule (text) ----
sched = json.load(open(os.path.join(os.path.dirname(__file__), "wards_schedule.json")))
json.dump({k: v["raw"] for k, v in sched.items()}, open(os.path.join(OUT, "schedule209.json"), "w"),
          ensure_ascii=False, separators=(",", ":"))

for fn in sorted(os.listdir(OUT)):
    report[fn] = f"{os.path.getsize(os.path.join(OUT, fn)) / 1024:.0f} KB"
print(json.dumps(report, indent=1))
