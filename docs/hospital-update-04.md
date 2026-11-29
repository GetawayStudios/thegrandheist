# Hospital Update 04 — General Hospital exterior

Base: validated campus release 6a16269146f68b629cd5189cf2804f0ebcdd7ae9. The original Prompt 4 was not committed; this is its actual implementation.

- Three connected exterior blocks on the existing foundation: central 23 x 23 m, 18.6 m high, and two lower wings for outpatients and emergency. Four separate architectural doors, two canopies, including a 28 x 12 m ambulance bay, English signage, window ribbons, roof HVAC, benches and entrance light strips.
- Existing patient and staff parking, streets, landscaping and ambulance approach retained. Building shells and canopy supports have live collision records. Geometry uses shared unit boxes, cached materials, instancing and the corrected late-sector registration (LOD, batching, streaming index).
- Map reflects the building footprints and canopies. No new interior is registered; architectural doors remain closed until the next stage. No new mission targets or changes to save schema. No ambulance-base migration; the medical dispatch and treatment logic remain as before.
- TGHHospital58.audit() reports actual exterior plan, sectors, signs, collision and vehicle arrival sweeps. Pure policy and Chromium regression checks retain the existing hospital/campus checks. Real visual review is separate from automated numerical and browser gates.
