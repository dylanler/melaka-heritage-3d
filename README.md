# Jonker & Stadthuys: Melaka Senja

Explore Dutch Square and Jonker Street in a hand-built Three.js miniature. The tour compresses the city around the river so you can see the landmarks together and reach either bank on foot. The street layout, shops, cruise route and skyline are artistic interpretations.

## Run locally

Use Node.js 22.12+ or a recent Node.js 24 release.

```sh
npm ci
npm run dev
```

Run `npm run build` to type-check the project and produce the static site in `dist/`. Use `npm run preview` to serve the production build locally. Vercel can use its standard Vite preset with the repository root as the project directory. All fonts and image assets are local. No service keys or backend are needed.

## Tour controls

| Control | Action |
| --- | --- |
| Diorama or 1 | Drag to orbit. Select Diorama again for the overhead preset. |
| Street Stroll or 2 | Move with WASD or the touch joystick. Hold Shift to walk faster. Drag to look around. |
| River Cruise or 3 | Ride at the bow. Look around by dragging. Use Pause cruise to hold the boat in place. |
| Scroll, pinch or + / − | Change the viewing distance or field of view. |
| Compass or R | Reset the active camera. |
| + marker | Read a story. Use the arrows to browse all six or select Walk here to visit a site. |
| Map pin | Show or hide all markers. |
| Atmosphere | Change lighting, weather and ambient sound. |
| Speaker | Start or mute Web Audio. Sound starts off. |
| Question mark | Open the guide and the full heritage story list. |

Use a browser with WebGL 2. Hardware acceleration is recommended, particularly for the moving cameras. The renderer caps pixel density at 2 and uses ACES filmic tone mapping. On supported software renderers, a colour and depth buffer caches stationary scenery while the river and vehicles continue to move.

## Places and history

- [UNESCO World Heritage Centre](https://whc.unesco.org/en/list/1223/) covers the trading history of Melaka and George Town.
- [Tourism Malaysia’s Dutch Square guide](https://www.malaysia.travel/explore/dutch-square) describes the church, Stadthuys, fountain and clock tower.
- [Bernama](https://www.bernama.com/en/news.php?id=1809305) reports the Tan family story behind the tower.
- [Christ Church, Malacca](https://en.wikipedia.org/wiki/Christ_Church%2C_Malacca) and [Jonker Walk](https://en.wikipedia.org/wiki/Jonker_Walk) provide further context for the architecture and shops.

## Artwork

The geometry, lanterns, floral beca, signage, tiled ornament, mural and soundscape are generated in the project. The following CC0 assets from Poly Haven were cropped, resized or converted for the scene.

| Local artwork | Original | Artist |
| --- | --- | --- |
| sky.jpg | [Kloppenheim 06 (Pure Sky)](https://polyhaven.com/a/kloppenheim_06_puresky) | Greg Zaal and Jarod Guest |
| roof.jpg | [Clay Roof Tiles 02](https://polyhaven.com/a/clay_roof_tiles_02) | Amal Kumar |
| limewash.jpg | [Red Plaster Weathered](https://polyhaven.com/a/red_plaster_weathered) | Amal Kumar |
| square.jpg and normal.jpg | [Cobblestone Square](https://polyhaven.com/a/cobblestone_square) | Rob Tuytel |
| bank.jpg | [Old Stone Wall 02](https://polyhaven.com/a/old_stone_wall_02) | Charlotte Baglioni |

The UI uses Cormorant Garamond and DM Sans from Fontsource, with icons from Lucide.
