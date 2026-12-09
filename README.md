# LAST SURVIVOR

A third-person 3D survival adventure designed for Android phones.

## Browser prototype (new development path)
The project now includes a browser-based 3D prototype in `web/`, built with Three.js. It is designed to run on mobile browsers and later be packaged as an Android APK using a web-to-Android wrapper such as Capacitor.

### Browser controls
- Left virtual joystick: move.
- Drag on the right side: rotate the camera.
- Desktop fallback: WASD or arrow keys.

### Run locally
Open `web/index.html` through a local web server. The Three.js module is loaded from a CDN, so an internet connection is required.

### Publish with GitHub Pages
The workflow in `.github/workflows/pages.yml` deploys the contents of `web/` when web files change on the `main` branch. In the repository, enable **Settings → Pages → Build and deployment → Source: GitHub Actions** if Pages has not been enabled before. After the workflow succeeds, GitHub will show the published URL in Settings → Pages.

## Android APK plan
1. Stabilize and test the browser build on the target phone.
2. Add a Capacitor Android wrapper.
3. Build and sign an APK through an Android build environment.
The APK is a later step; the current web prototype is not an APK yet.

## Legacy Godot prototype
The original Godot prototype is retained in the repository under `project.godot`, `scenes/`, and `scripts/`. The browser version is the active direction going forward.

## Current web prototype features
- 3D third-person camera and capsule character.
- Mobile virtual joystick and right-side camera drag.
- Basic outdoor terrain, crates, trees, lighting, and shadows.
- Keyboard controls for desktop testing.
