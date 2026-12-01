# DME49B Group 05 — Lube-Oil Filter Bracket Simulator

**Design Improvement of a Lubricating-Oil Purifier Feed Strainer & Filter Unit Support Bracket**

Single-page React + TypeScript + Vite + Three.js (`@react-three/fiber`, `@react-three/drei`) + Tailwind CSS simulator.

## Team (DME49B, Group 05)
- **S1** MUHAMMAD AWWALUDEEN BIN FAUZAN (`ALAM024119`) — Geometry
- **S2** MUHAMMAD HADI IMAN BIN HARUN (`ALAM024092`) — Simulation
- **S3** MUHAMMAD NABIL HAKIM BIN IZAMANISHAM (`ALAM024116`) — Animation

## Design Targets & Baseline
- **Load:** 1,500 N downward
- **Targets:** `FoS >= 2.0` AND `deflection <= 1.0 mm`
- **Baseline (`P = 1500 N`, `t = 10 mm`, `gusset = OFF`):**
  - `sVM ≈ 150.0 MPa`
  - `delta = 2.00 mm`
  - `FoS ≈ 1.67` (both targets fail -> `CRITICAL`)

## Quick Start

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```
