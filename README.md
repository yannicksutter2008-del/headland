# Headland

A hiking planner with 409 tours in Europe, Australia and Southeast Asia, on a 3D relief that is drawn in the browser.

**Open it:** https://yannicksutter2008-del.github.io/headland/

- Day tours and multi-day tours with heights, grades from T1 to T6, walking times at your own pace, huts, forks and warnings
- A globe, a flight along every route, films, pictures and a printable roadbook
- On the phone: your place on the map, turns, an alarm beside the route and a recording, also without signal once a tour is kept on the phone
- Weather and the best time to start for every tour, from Open-Meteo, and the names of the mountains you see from a summit
- A film of your walk with your own photos at the places where you took them, made on your device
- For Garmin: courses as FIT files and an app for the watch with all tours. It says aloud where to turn, tells you when to turn back before dark, names the summits around you and takes your own routes without a cable
- GPX, TCX and KML in and out

This repository holds the finished website, without a build step: `index.html`, the scripts in `js/` and the maps in `data/`. Tours and recordings of visitors stay in their own browser.

## Data

Paths, huts, names, water and forest in `data/` come from © OpenStreetMap contributors and are available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). Heights come from Mapterhorn and the open terrain models it joins, satellite pictures contain modified Copernicus Sentinel data. Every source and its licence: [licences.html](https://yannicksutter2008-del.github.io/headland/licences.html).

Headland is a planning aid. Snow, rockfall and closures are not in the data, and a forecast can be wrong. Check locally before you go.
