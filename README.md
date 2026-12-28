# Kaleido Spectroscope

HTML5 Canvas and JavaScript project scaffolded with ES modules and organized source folders.

## Project Structure

```text
.
├── index.html          # Entry HTML page with full-viewport canvas and minimal HUD
├── README.md
├── assets/             # Static media assets
│   ├── audio/          # Placeholder for audio samples
│   └── images/         # Placeholder for textures or images
├── styles/
│   ├── reset.css       # Base layout reset
│   └── main.css        # Theme variables, canvas layout, and HUD styles
└── src/
    ├── main.js         # Application bootstrap
    ├── config/
    │   └── settings.js # Shared configuration constants
    ├── core/
    │   ├── canvas.js   # Canvas sizing, DPR scaling, and resize handling
    │   └── loop.js     # requestAnimationFrame loop with clamped delta time
    ├── audio/          # Placeholder for future audio/spectrum input modules
    ├── renderer/
    │   └── scene.js    # Phase 1 placeholder canvas renderer
    └── utils/
        └── math.js     # Shared math constants and helpers
```

## Running Locally

Because the app uses native ES modules (`type="module"`), serve the folder over HTTP rather than opening `index.html` directly via `file://`:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.
# spectroscope-2d-game
