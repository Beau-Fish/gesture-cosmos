# Gesture Cosmos

**Real-time hand gesture controlled 3D particle universe** — clench your fist to form a planet, open your hand to scatter a nebula.

Built with Three.js, MediaPipe Hands, and custom GLSL shaders.

## Features

- **Fist → Planet**: Particles converge into a dense, glowing solid sphere with an orbiting ring system
- **Open Hand → Nebula**: Particles scatter into a cosmic cloud across 3D space
- **Move Hand → Rotate View**: Pan and orbit the scene by moving your palm
- **Real-time Depth Fog**: Atmospheric perspective for true 3D depth
- **Starfield Background**: 2,000 distant stars with parallax drift
- **Planetary Ring**: 8,000 cyan/blue particles forming a tilted orbital ring (appears on contraction)

## How It Works

| Gesture | Effect |
|---|---|
| Open hand (5 fingers) | Particles scatter into nebula cloud |
| Close fingers 4→3→2→1 | Gradual contraction toward center |
| Fist (0 fingers) | Solid planet with ring system |
| Move palm | Rotate / orbit the scene |

## Tech Stack

- **Three.js** — WebGL 3D rendering, custom `ShaderMaterial` with additive blending
- **MediaPipe Hands** — Real-time 21-point hand landmark detection
- **Vanilla JS (ES Modules)** — No framework, no build step

## Run Locally

```bash
git clone https://github.com/Beau-Fish/gesture-cosmos.git
cd gesture-cosmos

# Any static server works:
npx serve . -p 3000
# or
python -m http.server 3000
```

Then open `http://localhost:3000` and allow camera access.

## Structure

```
├── index.html          # Entry point + CDN imports
├── css/styles.css      # Glassmorphism UI
├── js/
│   ├── main.js         # Scene setup, gesture→particle mapping, animation loop
│   ├── particles.js    # Custom ShaderMaterial particle system with contract/expand
│   ├── gestures.js     # Finger extension detection, palm tracking, pinch
│   ├── handTracking.js # MediaPipe Hands webcam pipeline
│   └── shapes.js       # Solid sphere & shape generators
```

## License

MIT
