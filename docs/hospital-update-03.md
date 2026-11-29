# Hospital Update 03 — north campus parcel and access

Base: validated Hospital Update 02, main at 5a841cb7706de7a106c448c4012f771d6c980ee9.

## Site selection

The preferred site is in the north strip between the existing roads X=150 and X=300, centered at X=225, Z=-524. The planner tests neighboring north-strip parcels and several Z offsets in a deterministic order against the live building/fixture collision index, shoreline, terrain height, and legacy mission anchors (35 m clearance). The entire footprint and access connectors must pass. If no candidate fits, startup validation fails rather than releasing an overlapping campus. The actual selection is recorded in TGHHospital57.audit() and browser-release.json. Existing campaign venue selection is within |X| and |Z| < 440; this stage registers no new mission venue or interior.

## Implemented site

- 96 x 86 m campus (8,256 m²), local level surface with 62 x 24 m foundation pad for a later building.
- West/public 9 m driveway to patient parking and common aisle; east/medical 10 m independent access to an 11 m apron and 20 x 20 m turnaround. Both attach to existing north-south roads. The emergency access stays within the existing graph's northern end at Z=-560.
- Separate patient and staff parking lots, 28 marked spaces each, continuous shared aisle. Parking spaces are physically driveable but do not yet have a new automatic parking allocation system.
- Five pedestrian walkway rectangles including both street-side connections, arrival plaza and north walkway. Raised driveway crossings retain existing sidewalk levels; collision and visible ramp heights use the same local function.
- Six trees, planted strips, six street lamps integrated with the existing nearest-lamp pool, kerbs, real directional/parking signs, and updated minimap and city map.
- Shared geometry/materials, instanced markings/kerbs/trees, existing world-sector culling and local pedestrian navigation invalidation. An outdoor garden is added to the existing ambient NPC leisure destination pool; no extra persistent NPC simulation is introduced.

## Compatibility and release gates

The original ambulance dispatch anchor (-300,-150) and all service algorithms remain unchanged. The new apron is prepared for the later service-base migration, not an active ambulance dispatch base. Route connectivity is checked against the existing road graph; no new emergency routing spur or interior registration is added in this stage. Existing mission/save IDs stay intact.

The browser audit records actual parcel, foundation, parking counts, lighting, trees, signs, vehicle collision sweeps, pedestrian graph/sidewalk connection, mission clearance and road route. Pure policy tests cover candidate rejection, fallback, ramp heights, surface union, and collision sweep. The existing CI publishes the complete standalone HTML only after successful tests. Full visual driving review and real ambulance routing into the apron remain later validation tasks.
