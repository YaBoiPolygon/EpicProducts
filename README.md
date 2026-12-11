# PORTFO — Pol TG (`@YaBoiPolygon`) 3D Snowboard Drone Expedition

An interactive scroll-driven **2D/3D alpine drone flight portfolio** crafted for smooth 60fps performance without heavy WebGL shaders:

1. **01 // Peak Drop (Mid-Air Snapshot)**: Frozen mid-air stylized snowboarder stickman (`beanie + mirrored goggles + scarf + POL TG // 3D board`) beside extruded chrome-glass `POL TG` lettering. Drag anywhere to orbit the drone camera.
2. **02 // Carve Run & 3D Info Cube**: Drop down the slope carving through snow-capped pines alongside trail signs and a **draggable 6-sided CSS 3D Identity Cube**.
3. **03 // Lodge Roof Jump & Window Breach**: Rider launches over the snowy ski chalet roof while the drone dives underneath and flies **straight through the warm amber lodge window**.
4. **04 // Cozy Ski Lodge Interior**: Flickering stone hearth, wooden rafters, propped snowboards, seated riders, steaming cups of **COR pure cocoa**, interactive project drafting boards, and active venture tables.
5. **05 // Sunset Chairlift Deck**: Golden-hour mountain terrace with drifting chairlifts and waving stickman connecting you to GitHub, `@polxgone`, `@studxgone`, YouTube, and Portal.

## Swapping Stickman for Stacked 2D Photo Layers
`src/engine/LayeredRider.ts` includes a `photoLayers` image array hook so layered transparent PNG cutouts of Pol can replace the stylized stickman while keeping full 2.5D camera parallax depth.

## Build
```bash
npm install
npm run dev
npm run build
```
