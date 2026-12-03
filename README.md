# Kolkata Ward Map

**[shakhtar-sankur.github.io/kolkata-ward-map](https://shakhtar-sankur.github.io/kolkata-ward-map/)**

A free, open map of all 144 wards and 16 boroughs of the Kolkata Municipal Corporation, in English and Bengali.

- **Find your ward:** search instantly by neighbourhood, street, police station, assembly or Lok Sabha constituency, ward number, coordinates or any address. Search tolerates typos and remembers your recent searches. You can also tap the map or use your phone's location.
- **Ward details:** neighbourhoods, assembly and Lok Sabha constituency, police stations and boundary roads.
- **Ward facts:** area and 2011 Census population, density and literacy for each ward, plus a city-wide density view.
- **Fire Reach:** for a fire engine, a small tender and a fire bike, how many of each ward's buildings need a 30–90 m hose run or more, the typical drive from the nearest fire station, the lanes too narrow for that vehicle, and the typical distance to water. A city-wide view colours every ward by the share of buildings the vehicle cannot get within 30 m of, and each ward opens in 3D in [Mohanagar](https://shakhtar-sankur.github.io/Mohanagar/).
- **Print:** a one-page ward sheet for any ward.
- **The notified 209 wards:** search the official Schedule II of 11 September 2026 for the roads that bound each new ward.
- **[Ward Tracer](https://shakhtar-sankur.github.io/kolkata-ward-map/trace/):** an editor for drawing the 209 new wards on real streets. It drafts each ward automatically from the official text, routes along the named roads, and checks every named road against the drawn line. It also checks for self-crossings and overlaps. A ward counts only once it is marked verified.
- **Map tech:** vector maps with 3D buildings and light, detailed and dark styles. It installs on a phone like an app and works offline once opened.

This is an independent public map. It is not an official site of the Kolkata Municipal Corporation or the State Election Commission, and for anything legal the Corporation's own records decide.

## Data

| Layer | Source | Licence |
|---|---|---|
| Wards 1–141 | [DataMeet Municipal Spatial Data](https://github.com/datameet/Municipal_Spatial_Data), via OpenCity/Bharatlas | CC BY-SA 2.5 IN |
| Wards 142–144 (Joka) | City boundary minus wards 1–141. No open map of their separate lines exists, so they are shown together. | ODbL |
| City boundary, public places | © OpenStreetMap contributors, downloaded 30 November 2026 | ODbL |
| Population, density, literacy | Census of India 2011 (Primary Census Abstract), as cited on each ward's Wikipedia page | — |
| Neighbourhoods, constituencies, police stations | Each ward's Wikipedia page | CC BY-SA |
| Boroughs | The Corporation's borough–ward table | — |
| 209-ward schedule | [Notification No. 1728/UDMA-15011(22)/57/2026-LS-MA SEC](https://www.kmcgov.in/KMCPortal/downloads/1728_UDMA_KMC_Act_Schedule_II_Amendment.pdf), 11 September 2026 | Public record |
| Fire Reach, parks and water area | [Mohanagar](https://github.com/Shakhtar-Sankur/Mohanagar), measured on OpenStreetMap (2 December 2026) | ODbL |
| Machine-traced buildings and heights (in Fire Reach) | Google Open Buildings v3 and 2.5D Temporal; Microsoft Global ML Building Footprints | CC BY 4.0; CDLA Permissive 2.0 |
| Base map | [OpenFreeMap](https://openfreemap.org) (OpenMapTiles, OpenStreetMap) | ODbL |

**Notes on the data**
- **Seamless wards:** the source ward lines are rebuilt into one seamless set, so neighbouring wards share exactly the same edge with no gaps or overlaps. The adjustments are hair-thin slivers, about 2 hectares across the whole city.
- **Census figures:** the 141 wards add up exactly to Kolkata's official 2011 total of 4,496,694. Five ward pages had figures that disagreed internally, and the official city total shows which figure is right in each case: the totals are corrected for wards 121 and 123, and the men/women split is left out for wards 12, 13 and 29. Wards 142–144 were formed in 2012, after the Census, so they have no 2011 figures.
- **Public places:** these are only what is mapped in OpenStreetMap, which is incomplete in Kolkata.
- **Fire Reach:** every lane's clear width is measured between the walls of the buildings on the open map. Where the open map has no building, machine-traced outlines from Google and Microsoft fill the gap, and each ward says how many of its buildings are machine-traced. Wards where most buildings are machine-traced and the streets are thinly mapped are not ranked, since missing lanes can make hose runs look longer. Drive times come from the 7 fire stations on the open map, so they are upper limits. For planning only, not a safety certificate. Rebuilt with `tools/build_firereach.py` after running Mohanagar.

Downloads are in [`data/`](data/): GeoJSON for wards, boroughs and labels, a CSV of all wards with their Census figures, Fire Reach by ward as CSV and JSON, and the 209-ward schedule as JSON.

## Run it locally

Any static web server works, for example:

```
python3 -m http.server
```

Then open <http://localhost:8000>.

## Licence

The code is under the MIT licence. Each data file keeps its source's licence, as listed above.

Made in Kolkata by [Sankur Kundu](https://shakhtar-sankur.github.io).
