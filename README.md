# LAST SURVIVOR

A third-person 3D survival adventure for Android.

## Current development setup
- Engine: Godot 4 (Android editor workflow)
- Target: Android phones
- Camera: Third-person
- Visual target: Mid-range realistic style
- World: Open-world design, streamed/loaded in manageable areas
- First milestone: A small playable prototype

> The project is being bootstrapped on a phone. Godot is used for on-device editing because the Unity Editor is not supported as a full Android-phone workflow. The game design remains portable in concept.

## Prototype 01 — playable greybox
- Third-person capsule player with collision.
- Follow camera with touch drag to orbit.
- Virtual joystick on the lower-left side of the screen.
- WASD/arrow-key fallback for desktop testing.
- Flat test island with solid supply-crate obstacles.
- Basic on-screen prototype title and control hint.

This is the first movement test, not the finished game. Character art, animations, gathering, survival meters, save/load, and expanded world areas come in later milestones.

## Project structure
- `scenes/` — game scenes
- `scripts/` — GDScript logic
- `assets/` — models, textures, audio
- `ui/` — interface scenes
- `docs/` — design and development notes

## Opening the project
Install/open Godot 4 on Android, import this repository folder as a project, then open `project.godot`.
