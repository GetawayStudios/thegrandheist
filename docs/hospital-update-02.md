# Hospital Update 02 — removal of the primary legacy facility

Base: Hospital Update 01, validated release 0d948c4325391b663b2f7a355c3f74d9bc50859d.

The old hospital is the same building selected by the legacy facade anchor (-300,-150). The actual baked footprint is identified by the original nearest-building selector and exact object ownership. Its replayed meshes are detached before neon generation and static batching; streamed facade owner is removed, exterior building list excludes it, and the old hospital group and sign are never mounted. No unrelated building is deliberately removed. Independently labeled MEDICAL CENTER venues, if present, remain available.

The collision index is rebuilt through the existing safe fallback because the baked collision snapshot includes the retired footprint. Navigation uses the existing safe lazy-rebuild path when the snapshot differs. Original generic building IDs after the removed index are preserved. The retired ID no longer registers an interior; saved world jobs referencing invalid IDs are filtered by the existing restoreData97 validator. Other home/market/coastal IDs and the save schema remain unchanged.

Baked map imagery is masked over the retired footprint and live map paths redraw over it. Address and wayfinding triangles within the retired parcel margin are excluded. No new complex, buildings, or temporary visible hospital is created.

Ambulance dispatch still uses the original road anchor (-300,-150), with the original safe parking selection and graph. The dispatch, accident, crew/stretcher, return route, limits, and traffic coordination algorithms are unchanged. The address descriptor is retained solely to identify the retired parcel and is not consulted by ambulance dispatch. The treatment code and shared medical interior template remain available for the future complex; the removed building is no longer an interaction target.

Runtime audit TGHHospital55.audit() now reports retired footprint and ID, removed mesh count, absence from world and entry registry, collider state, both route directions and parking anchor. Browser gate tests those properties and verifies the live collision index. Pure policy test exercises actual owner-only removal and index preservation. Tests are release gates, not a substitute for visual review or a full driven incident/return scenario.

Next: select and validate the new hospital parcel; no relocation of ambulance dispatch until a verified new road-connected base exists. The safe collision/navigation fallback can incur additional startup or navigation work; measure before adding the complex and regenerate affected baked packs if needed.
