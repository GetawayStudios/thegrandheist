# THE GRAND HEIST I — Hospital Update 01

Base: main at d44be3442c38c434fd3eb3760a7549e90a6504f0 (PROMPT 54, previously validated release). This stage does not change the world layout, building footprints, navigation assets, save schema, or gameplay. The current hospital stays open.

## Audit (line numbers in base src/game.js)

- 171: replayBuilding31, baked building geometry and identity; 264–266: sign texture and building labels including MEDICAL CENTER.
- 365: exterior colliders are derived from building footprints with margins, before facility decoration is mounted. The facade is decoration, not a second collision footprint.
- 903–906: serviceHome has ambulance (-300,-150), fire (300,150), police (0,300); older roadPoint/serviceRoute helpers.
- 914: reportAccident creates incident, dispatches ambulance.
- 944: crewPerson/buildCrew73 uses shared meshes, pooled personnel.
- 953–954: facility chooses the nearest baked building to serviceHome, marks it service89, mounts sign and red cross. Thus a change to the ambulance base previously also moved the visual facility selection.
- 960: ambulanceWork, two crew members, stretcher, casualty handling and return. Patient removal/transport is an existing simulation; there is no separate patient admissions system yet.
- 2198–2201: pedestrian venue registration, including public buildings and medical center.
- 2382–2418: dispatch limits, baked service graph, safe roadside anchor and graph path. The current dispatch coordinate is a search origin, not an exact garage parking spot.
- 2425–2479: event validity, queue priority, start, return, collision avoidance, emergency work, traffic yielding, map markers, cleanup.
- 2484–2496: InteriorManager registers building:<index> records, resolves safe entry and shared generic collisions; publicRegister89 can recover an inaccessible entry. IDs are used by saves and mission routing.
- 2621–2645: public facility definitions, hospital rooms and medical label, baked public:hospital module, public venue registration and signage. MEDICAL CENTER label can independently identify an additional medical venue; do not assume there is just one.
- 2646–2654: shared indoor actors and public facility save/restore; 2655–2661: Dr. Maya, B interaction and $40 full-health treatment; 2681–2683: interior lighting profile. Public venue IDs, rooms and collision template remain compatible.
- 3155–3157 in preceding releases: world venue registry; after changes to dialogue, locate initWorld97 and missionRouteFor54 by function name rather than stale line offsets.

## Stage 01 changes

- hospitalSite55 holds independent legacyFacade and dispatch descriptors with the same original values. It is not a new building or inactive mock complex.
- medicalVenue55 recognizes the existing primary medical venue by an explicit semantic ID, not ambulance service ownership. MEDICAL CENTER label mapping remains unchanged.
- mountFacilityFacade55 mounts the same geometry and baked sign; returns references to the original building, group and sign. Sign geometry stays in the existing scene pipeline. Future removal must occur before static batching, not by blindly removing a reference after batching.
- serviceBase55 adapts the independent home coordinate to the existing safe road anchor. Units retain their actual assigned home for return. No new vehicles, geometry, material, NPC loops or libraries.
- TGHHospital55.audit() reads the baked primary footprint, public record IDs and actual entry points, exterior/room collider counts, road anchor and route sample. The browser test records it in reports/browser-release.json. Sample route uses a graph projection, not a guarantee of free parking under live traffic.
- Existing saves remain unchanged; no building index changes and no data migration in this stage.

## Next stages (not implemented)

1. Select an outskirts parcel after checking land/sea boundary, road graph connectivity, footprint/entrance clearances, existing services, street furniture, NPC venue and mission references. Do not select or reserve an unverified location.
2. Build the new exterior in the existing world pipeline, with shared geometry/materials and sectors. Regenerate affected baked geometry, texture/label, collision, nav and map assets and update hashes if required.
3. Register real entrance, medical interior and service yard separately. Keep the old site active until new access, ambulance route and player treatment pass tests.
4. Switch ambulance dispatch descriptor to a verified road-connected home, preserve per-unit return targets, and test dispatch, congestion, incident completion and reset.
5. Migrate stable public venue/mission/save references explicitly; decide whether the old medical building remains a clinic. Revalidate all service types, entrances, NPC population, frames and full browser release before publication.

## Release

Run npm test, cloud checks, npm run build, real Chromium WebGL tests and interior tests. Existing workflow publishes the complete standalone HTML only after successful gates. Download the tested HTML artifact from the relevant GitHub Actions run. Visual review of the later construction is a separate task.
