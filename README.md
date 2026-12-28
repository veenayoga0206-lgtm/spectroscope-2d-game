# Kaleido Spectroscope

HTML5 Canvas and JavaScript game project built with native ES modules (no bundler or external dependencies).

## Project Structure

```text
.
├── index.html               # Entry page with full-viewport canvas, HUD, and state overlay
├── README.md
├── assets/
│   ├── audio/               # Placeholder for audio samples
│   └── images/              # Placeholder for textures or images
├── styles/
│   ├── reset.css            # Base layout reset
│   └── main.css             # Theme variables, HUD, badge, and overlay styling
└── src/
    ├── main.js              # Bootstrap wiring GameEngine and HudController
    ├── config/
    │   ├── constants.js     # Game state IDs, labels, and allowed transition map
    │   └── settings.js      # Display, loop timing, gameplay defaults, controls, theme
    ├── core/
    │   ├── canvas.js        # Canvas sizing, DPR scaling, and resize handling
    │   ├── engine.js        # Central GameEngine orchestrating all subsystems
    │   ├── input.js         # Keyboard input tracker and action bindings
    │   ├── loop.js          # Fixed-timestep update + rAF render loop with FPS tracking
    │   └── stateMachine.js  # Finite state machine with guarded transitions
    ├── states/
    │   ├── baseState.js     # Shared lifecycle interface
    │   ├── bootState.js     # Initializes session defaults and enters Menu
    │   ├── menuState.js     # Landing/title state
    │   ├── playingState.js  # Active fixed-timestep simulation state
    │   ├── pausedState.js   # Paused state (renders frozen frame + overlay)
    │   └── gameOverState.js # End-of-run summary state
    ├── renderer/
    │   ├── atmosphere.js    # Cathedral vault backdrop, gothic ribs, light beams & dust motes
    │   ├── roseWindow.js    # Offscreen-cached stained-glass rose window with live shimmer
    │   ├── scene.js         # Layer compositor orchestrating the full environment
    │   └── walkway.js       # Perspective stone walkway, brass trim, piers & floor caustics
    ├── ui/
    │   └── hud.js           # DOM HUD, throttled metrics, and state action buttons
    ├── audio/               # Placeholder for future audio/spectrum input modules
    └── utils/
        └── math.js          # Shared math constants and helpers
```

## Game State Flow

```text
BOOT -> MENU -> PLAYING <-> PAUSED
                   │           │
                   ▼           ▼
                GAME_OVER <────┘
                 │    │
                 ▼    ▼
              PLAYING  MENU
```

## Controls (Phase 2)

| Key | Action |
| --- | --- |
| `Enter` / `Space` | Start game (Menu/Game Over) or Resume (Paused) |
| `P` / `Escape` | Toggle Pause / Resume |
| `R` | Restart run (Paused / Game Over) |
| `G` | Trigger Game Over (Playing / Paused) |
| `M` | Return to Menu |

## Running Locally

Because the app uses native ES modules (`type="module"`), serve the folder over HTTP:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.
