# PORTFO — Pol TG (`@YaBoiPolygon`) Real-Time 3D Snowboard Portfolio

True continuous **WebGL 3D scroll-driven experience** powered by **React Three Fiber, Drei, Three.js, GSAP ScrollTrigger, Lenis**, and **Tailwind CSS** using custom binary `.glb` models (`public/models/snowboarder.glb`, `public/models/chalet.glb`, `public/models/alpine_props.glb`) and Drei studio lighting (`Environment` + `ContactShadows`).

## Continuous 3D Choreography (`0% -> 100%`)
1. **01 // Peak Drop**: Frozen mid-air articulated `.glb` stickman snowboarder beside frosted-ice 3D `POL TG` typography. Drag anywhere to orbit camera.
2. **02 // Alpine Slope Carve**: Rider carves down snowy terrain past cloned 3D snow pines and trail milestones (`Estonia -> Korea University`, `IB HL STEM`, `@polxgone`).
3. **03 // Pre-Jump Rotation -> Roof Jump & Window Speed Dash**: Camera orbits cleanly into a front-facing perspective *before* the kicker jump, capturing both the glowing timber cabin window ahead and the rider launching OVER the roof and top camera frame as FOV surges (`speed dash`) directly through the open chalet window panes.
4. **04–05 // Cozy Timber Hut Interior**: Real-time stone hearth fireplace flickering light, wood rafters, seated 3D lodge stickmen, dining oak tables, and rising steam above the **COR Cocoa Cup** — plus clickable **12 Workshop Projects** and **4 Active Ventures**.
5. **06 // Picture Portal -> Mountain Lift Summit & Connect**: Camera zooms smoothly past the table & steaming cup straight through the back-wall framed picture onto the golden sunset ski lift deck with moving chairs, waving bench stickman, and contact form.

## Regenerating Compact `.glb` Assets
```bash
node scripts/build-glbs.mjs
npm run build
```
