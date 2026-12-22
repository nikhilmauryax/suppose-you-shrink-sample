# Suppose You: the shrinking video (9:27)

1920x1080, 30 fps, 17005 frames. Three.js scenes rendered with Remotion; every frame is a pure function of the frame number.

- `src/engine/` characters, props, sets and the renderer (`film.js`)
- `src/story/` the storyboard, one file per chapter

    npm ci
    npx remotion studio                    # preview
    node stills.mjs 30 300 600             # review stills into stills/
    npx github:Razee4315/coldframe render ShrinkFilm --chunks 20   # cloud render

All rights reserved: the narration and artwork are not licensed for reuse.
