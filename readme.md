# CampNav

**An interactive 3D campus map and walking-navigation app for Godfrey Okoye University (GOU)**

CampNav lets a student or visitor open a web page, search for a building or a lecturer, and instantly see where it is on a 3D model of the campus. One tap on **Navigate Here** draws the shortest walking route and sends an animated "student guide" character along it, with a live distance and ETA readout. It also works with real GPS, showing your position and compass heading on the map.

It is built as a Progressive Web App (PWA), so it can be installed on a phone's home screen like a native app and needs no app-store release.

---

## Table of contents

- [Why CampNav](#why-campnav)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Available scripts](#available-scripts)
- [Project structure](#project-structure)
- [How it works](#how-it-works)
  - [Coordinate systems](#coordinate-systems)
  - [Data files](#data-files)
  - [Search](#search)
  - [Routing](#routing)
  - [Rendering](#rendering)
  - [Positioning (GPS and compass)](#positioning-gps-and-compass)
  - [State management](#state-management)
- [Adding or editing campus data](#adding-or-editing-campus-data)
- [Testing](#testing)
- [Deployment](#deployment)
- [Current status and roadmap](#current-status-and-roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Why CampNav

University campuses are hard to read from a flat map. New students lose time (and sometimes lectures) hunting for a faculty block, a lecturer's office, or the right entrance. Generic map apps don't know about lecturers, office hours, or which door of a building to use.

CampNav is built around the questions students actually ask:

- *"Where is the Faculty Library?"*
- *"Where is Dr. Okonkwo's office?"*
- *"How do I get from the faculty gate to the 100-300 Level block?"*

Because the map is a lightweight 3D scene built from a small set of hand-curated JSON files, it runs in a browser, works on modest phones, and can be extended to new faculties by editing data rather than code.

## Features

**Explore**
- 3D campus scene with extruded building footprints, colour-coded per building, floating name labels, a paved compound apron, perimeter boundary, and walkways.
- Orbit, pan, and zoom camera, with a smooth fly-to animation when you select a place.
- Tap any building to open its info sheet.

**Search**
- Fuzzy search across **buildings**, **points of interest**, and **people** (lecturers and staff). Typos are tolerated: searching `lybrary` still finds the Faculty Library.
- Searching for a person resolves their room code (e.g. `CS-101`) to the building that contains it, and shows their title, department, room, and office hours.
- Building sheets list the people based there.

**Navigate**
- Shortest-path walking routes over a hand-authored walkway graph using A\*.
- Animated dashed route line drawn on the ground.
- A "Student Guide" character that walks the route, with:
  - Play / pause / replay
  - 1x, 2x, 4x simulation speed
  - Third-person follow camera (automatically released if you grab the camera)
  - Live remaining distance, ETA, and a progress bar
  - A celebratory "Arrived!" state

**Live location**
- Real GPS positioning with a pulsing accuracy ring.
- Compass heading (device orientation) shown as a direction pointer.
- If GPS is available, routes start from the nearest walkway junction to you. Otherwise they start from the Faculty of Computing entrance.

**Robustness and tooling**
- Installable PWA with a service worker and web manifest (auto-updating).
- WebGL error boundary with a "Reinitialize 3D" recovery screen, and handling for WebGL context loss (common on phones after sleep or tab switching).
- Data tooling: a KML-to-footprint converter and a data validator.
- Unit tests for geo maths and search.

## Tech stack

| Area | Technology |
| --- | --- |
| UI framework | React 19 |
| Language | TypeScript |
| 3D rendering | three.js via `@react-three/fiber` and `@react-three/drei` |
| State | Zustand |
| Search | Fuse.js (fuzzy search) |
| Build tool | Vite |
| PWA | `vite-plugin-pwa` (Workbox) |
| Testing | Vitest + jsdom |
| Linting / formatting | Oxlint, ESLint, Prettier |
| Scripts | `tsx` for TypeScript CLI tools |

## Getting started

### Prerequisites

- **Node.js** (a current LTS release, 20 or newer, is recommended)
- **npm**
- A browser with **WebGL** support
- For GPS and compass features: a phone or device with location services, and a **secure context** (HTTPS or `localhost`), because browsers block geolocation on plain HTTP.

### Install and run

```bash
# 1. Clone
git clone https://github.com/MajestyChibuikem/campNav.git
cd campNav

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

### Try it on your phone

Run the dev server on your network, then open the shown Network URL on your phone (both devices on the same Wi-Fi):

```bash
npm run dev -- --host
```

Note that GPS needs HTTPS on a phone. For real-device GPS testing, use a deployed HTTPS build or an HTTPS tunnel.

## Available scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server with hot reload |
| `npm run build` | Type-check (`tsc -b`) then create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the Vitest suite once |
| `npm run lint` | Lint with Oxlint |
| `npm run validate-data` | Check `data/*.json` for structural errors |
| `npm run convert-kml -- <file.kml>` | Convert a KML polygon into a local-metre footprint |

## Project structure

```
campnav/
├── data/                     # All campus content (edit these to change the map)
│   ├── campus.json           # Origin, buildings, paths, POIs
│   ├── graph.json            # Walkable navigation graph (nodes + edges)
│   └── people.json           # Staff directory (name, title, room, office hours)
├── src/
│   ├── App.tsx               # Root: Canvas, search UI, directions panel
│   ├── main.tsx              # React entry point
│   ├── core/                 # Pure logic (no React, easy to test)
│   │   ├── geo.ts            # lat/lng <-> campus metres <-> three.js
│   │   ├── routing.ts        # A* pathfinding + nearest-node snapping
│   │   ├── search.ts         # Fuse.js index over buildings, POIs, people
│   │   ├── buildingUtils.ts  # Room-code prefix -> building lookup
│   │   └── positioning/
│   │       └── gps.ts        # watchPosition + device compass
│   ├── render/               # three.js scene (React Three Fiber)
│   │   ├── World.tsx         # Lights, fog, composes the scene
│   │   ├── Ground.tsx        # Landscape, compound apron, boundary line
│   │   ├── Buildings.tsx     # Extruded footprints, labels, selection
│   │   ├── Paths.tsx         # Walkway meshes
│   │   ├── RouteLine.tsx     # Animated dashed route
│   │   ├── RouteNavigator.tsx# Walks the avatar along the route
│   │   ├── StudentAvatar.tsx # Procedural walking character
│   │   ├── GpsMarker.tsx     # Blue dot, accuracy ring, heading cone
│   │   ├── Cameras.tsx       # Orbit controls + fly-to animation
│   │   └── theme.ts          # Colours, fog, lighting constants
│   ├── ui/                   # HTML overlay on top of the canvas
│   │   ├── SearchBar.tsx     # Search input + "my location" button
│   │   ├── ResultsList.tsx   # Search dropdown
│   │   ├── PlaceSheet.tsx    # Building / person info + "Navigate Here"
│   │   ├── DirectionsPanel.tsx# Distance, ETA, walk controls
│   │   └── WebGLErrorBoundary.tsx
│   ├── store/
│   │   └── appStore.ts       # Zustand global state
│   └── types/
│       └── data.ts           # TypeScript types for all data files
├── tools/
│   ├── convert-kml.ts        # KML polygon -> campus-frame footprint
│   └── validate-data.ts      # Data sanity checks
├── public/                   # Static assets (icons, favicon)
├── vite.config.ts            # Vite + PWA configuration
└── index.html
```

## How it works

### Coordinate systems

CampNav uses three coordinate spaces, and `src/core/geo.ts` converts between them:

1. **Geographic (lat/lng)**: what GPS gives you.
2. **Campus frame (metres)**: all data files use this. `+X` is East, `+Y` is North, `+Z` is Up. The `origin` in `campus.json` (a lat/lng) is `[0, 0]`. Conversion uses an equirectangular approximation, which is accurate to well within a metre over a campus-sized area.
3. **three.js frame**: `+X` right, `+Y` up, `-Z` forward. The mapping is `Three.X = X`, `Three.Y = Z`, `Three.Z = -Y`.

Keeping data in metres means footprints, paths, and routes are human-readable and independent of the 3D engine.

### Data files

**`data/campus.json`** describes the outdoor world:

```jsonc
{
  "origin": { "lat": 6.468744, "lng": 7.525807 },
  "buildings": [
    {
      "id": "fc-library",
      "name": "Faculty Library",
      "footprint": [[-25.92, -17.74], [-8.75, -2.81], [-14.34, 3.99], [-31.74, -11.28]],
      "floors": 2,
      "height": 6.04,
      "color": "#2563EB"
    }
  ],
  "paths": [ { "id": "fc-main-spine", "points": [[-15, -17], [5, -10], [15, 5]], "width": 3 } ],
  "pois":  [ { "id": "fc-main-entrance", "name": "Faculty of Computing Entrance", "position": [-2, -31], "kind": "gate" } ],
  "roads": [],
  "props": []
}
```

The current dataset models the **Faculty of Computing**: the Faculty Library, HOD & Final Year Block, 100-300 Level Block, Callis Facit Restaurant, Tuck Shop, Faculty Secretary Office, and Faculty ICT Office, plus the faculty entrance and courtyard.

**`data/graph.json`** is the walkable network used for routing. Nodes are `junction`s or building `entrance`s; edges have a length in metres and a kind (`walk`, `stairs`, `lift`). The graph is treated as undirected.

**`data/people.json`** is the staff directory. Each person has a `roomId` such as `CS-101`. The building is derived from the room-code prefix (see [`buildingUtils.ts`](src/core/buildingUtils.ts)), with longer prefixes (`CS-HOD`) winning over shorter ones (`CS`).

### Search

`src/core/search.ts` builds one Fuse.js index from every building, POI, and person at startup. Each result carries a `type`, a `title`, a `subtitle` (for people: `Title • Department`), and, where possible, the `buildingId` it belongs to, so selecting a lecturer can fly the camera to their building. The fuzzy threshold is `0.4`.

### Routing

`src/core/routing.ts` implements **A\*** over `graph.json`, using straight-line distance as the heuristic and edge `length` as the cost.

- **Start node**: the nearest non-entrance node to your GPS position, or the faculty entrance (`n_entrance`) if there is no GPS fix or you are more than 250 m from every walkway junction (the directions panel says so). Entrances are skipped when snapping so routes begin on a walkway junction.
- **Goal node**: the `entrance` node of the target building.
- If no path exists, the app tells the user instead of failing silently.

### Rendering

The scene is declarative React Three Fiber:

- Each building's footprint polygon is turned into a `THREE.Shape` and extruded to the building's `height`.
- The route is smoothed with a Catmull-Rom curve and drawn as an animated dashed line with a soft glow underneath.
- `RouteNavigator` advances the avatar by `2.2 m/s × speed` each frame, interpolating along route segments, updating heading and progress, and (optionally) driving a third-person follow camera.
- `Cameras` runs the fly-to animation by easing the orbit target and camera position, and cancels it the moment the user touches the controls.

### Positioning (GPS and compass)

`src/core/positioning/gps.ts` wraps `navigator.geolocation.watchPosition` with high accuracy enabled, and listens for `deviceorientationabsolute` to get compass heading (using `webkitCompassHeading` where provided). Results are pushed into the global store, where `GpsMarker` and `RouteNavigator` read them.

### State management

A single Zustand store (`src/store/appStore.ts`) holds search text, the selected building or person, the fly-to target, GPS location and heading, the active route, and all navigation playback state (walk state, speed, progress, camera mode, avatar position and heading). Components subscribe only to what they need.

## Adding or editing campus data

No code changes are needed to extend the map.

### Add a building

1. **Get the footprint.** In Google Earth, draw a polygon around the building and export it as KML.
2. **Convert it:**
   ```bash
   npm run convert-kml -- path/to/building.kml
   ```
   This prints the centroid, bounding box, area, and a footprint array in metres.
   > **Tip:** run standalone, the CLI centres the footprint on that polygon's *own* centroid. To get coordinates in the shared campus frame, call `parseKml(kml, origin)` and pass the `origin` from `campus.json`, so every building lines up.
3. **Add it to `data/campus.json`** under `buildings` with an `id`, `name`, `footprint`, `floors`, `height`, and `color`.
4. **Make it routable.** In `data/graph.json`, add an `entrance` node with the matching `buildingId`, and connect it to a nearby junction with a `walk` edge (length in metres).
5. **Map room codes.** Add a prefix in `src/core/buildingUtils.ts` so people with that room prefix resolve to the new building.
6. **Add people** to `data/people.json` if relevant.
7. **Validate:**
   ```bash
   npm run validate-data
   ```

### Add a path or landmark

Add a polyline to `paths` (with a `width` in metres) or a point to `pois` in `campus.json`. Remember that visual paths and the routing graph are separate: to make a new walkway routable, add nodes and edges to `graph.json` too.

## Testing

```bash
npm test
```

Current coverage:

- **`geo.test.ts`**: origin maps to `[0, 0]`, lat/lng round-trips, and campus-to-three.js round-trips.
- **`search.test.ts`**: empty queries, exact building match, person lookup with building resolution, and typo tolerance.
- **`routing.test.ts`**: A\* picks the shortest path by length, undirected edges, unreachable/unknown nodes, off-campus snapping, every building reachable from the default start, and room-prefix lookup.
- **`gps.test.ts`**: compass heading from Android (absolute alpha) and iOS (`webkitCompassHeading`) orientation events.

`npm run validate-data` also checks referential integrity: edges point to real nodes, every building has an entrance, the walkway graph is connected, and people's room codes map to a building (unmapped rooms are reported as warnings).

Core logic lives in `src/core/` with no React dependency specifically so it stays easy to test.

## Deployment

CampNav is a static site, so it can be hosted anywhere that serves files over **HTTPS** (required for GPS, compass, and service workers):

```bash
npm run build      # outputs to dist/
npm run preview    # sanity-check the production build locally
```

Deploy the `dist/` folder to a static host such as GitHub Pages, Netlify, Vercel, or Cloudflare Pages. If you host under a sub-path (e.g. GitHub Pages at `/campNav/`), set Vite's `base` option in `vite.config.ts` accordingly.

## Current status and roadmap

**Working today**
- 3D outdoor campus for the Faculty of Computing (7 buildings)
- Fuzzy search for buildings, POIs, and people
- A\* routing with animated walkthrough and follow camera
- GPS position and compass heading
- Installable PWA with WebGL failure recovery

**Designed in the data model, not yet built**
The types in `src/types/data.ts` already define the foundations for **indoor navigation**: per-building floor plans (`BuildingDetail`, `Floor`, `Room`), door positions and facing, `stairs`/`lift` edges with wheelchair accessibility flags, and QR-code **anchors** (`Anchor`) that would let a phone re-sync its indoor position without GPS, which is unreliable inside buildings.

**Ideas**
- Indoor floor plans and room-level directions ("second door after the stairs, left side")
- QR anchor scanning to fix indoor position
- Accessible-route option (avoid stairs)
- Expand beyond the Faculty of Computing to the full GOU campus
- Roads, trees, and lamp posts for a richer scene (`roads` and `props` are already in the schema)
- Offline-first caching of campus data
- Real staff directory and an admin way to update it
- More tests (routing, buildings-to-room mapping) and a CI pipeline

> **Data note:** the entries in `people.json` are seed data. Replace them with the real directory before public release.

## Contributing

Contributions are welcome.

1. Fork the repo and create a branch: `git checkout -b feature/my-change`
2. Make your changes and run `npm run lint`, `npm test`, and `npm run validate-data`
3. Open a pull request describing what changed and why

If you are adding map data, include a screenshot of the result.

## License

The project is licensed under the MIT license

---

Built by [Majesty Chibuikem](https://github.com/MajestyChibuikem) for the Godfrey Okoye University and Faculty of Computing community.