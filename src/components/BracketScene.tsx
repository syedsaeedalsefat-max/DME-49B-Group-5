import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface BracketSceneProps {
  loadN: number;
  thicknessMm: number;
  gusset: boolean;
  deflectionMm: number;
  isCritical: boolean;
}

const MM_TO_SCENE = 0.01;
const HORIZ_LEN_MM = 200;
const VERT_LEN_MM = 150;
const WIDTH_MM = 120;
const PATCH_LEN_MM = 50;
const SEGMENTS = 16;
const EXAGGERATION = 20;

interface BracketModelProps {
  loadN: number;
  thicknessMm: number;
  gusset: boolean;
  deflectionMm: number;
  isCritical: boolean;
}

function BracketModel({
  loadN,
  thicknessMm,
  gusset,
  deflectionMm,
  isCritical,
}: BracketModelProps) {
  const t = thicknessMm * MM_TO_SCENE;
  const horizLen = HORIZ_LEN_MM * MM_TO_SCENE;
  const vertLen = VERT_LEN_MM * MM_TO_SCENE;
  const width = WIDTH_MM * MM_TO_SCENE;
  const patchLen = PATCH_LEN_MM * MM_TO_SCENE;

  // Exaggerate downward deflection x20 for visual clarity (clamped to avoid extreme runaway)
  const tipDropScene = Math.min(deflectionMm * EXAGGERATION * MM_TO_SCENE, 1.5);

  // Build segmented horizontal plate to visualize cantilever bending
  const segments = useMemo(() => {
    const segLen = horizLen / SEGMENTS;
    return Array.from({ length: SEGMENTS }, (_, idx) => {
      const u = (idx + 0.5) / SEGMENTS;
      const x = (idx + 0.5) * segLen;
      // Cantilever beam deflection shape w(u) = (3u^2 - u^3) / 2
      const yOffset = -tipDropScene * ((3 * u * u - u * u * u) / 2);
      // Slope dw/dx = (-tipDropScene / horizLen) * (3u - 1.5u^2)
      const slope = (-tipDropScene / horizLen) * (3 * u - 1.5 * u * u);
      const rotZ = Math.atan(slope);
      return { x, yOffset, rotZ, segLen };
    });
  }, [horizLen, tipDropScene]);

  // Free-end patch center at x = 175 mm (200 - 50/2)
  const patchX = horizLen - patchLen / 2;
  const patchU = patchX / horizLen;
  const patchDrop = -tipDropScene * ((3 * patchU * patchU - patchU * patchU * patchU) / 2);
  const patchSlope = (-tipDropScene / horizLen) * (3 * patchU - 1.5 * patchU * patchU);
  const patchRotZ = Math.atan(patchSlope);

  // Midpoint drop for Horizontal Plate label
  const midDrop = -tipDropScene * ((3 * 0.25 - 0.125) / 2);

  // Triangular gusset geometry when reinforcement is active
  const gussetGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(0.6, 0);
    shape.lineTo(0, 0.6);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(t, 0.08),
      bevelEnabled: false,
    });
  }, [t]);

  const plateColor = isCritical ? '#94A3B8' : '#64748B';
  const brassColor = '#D97706';

  return (
    <group position={[-horizLen / 2, -vertLen / 3, 0]}>
      {/* Fixed Bulkhead backing plate */}
      <mesh position={[-0.08, vertLen / 2, 0]} receiveShadow>
        <boxGeometry args={[0.16, vertLen + 0.5, width + 0.6]} />
        <meshStandardMaterial color="#1E293B" metalness={0.5} roughness={0.7} />
      </mesh>

      <Html position={[-0.35, vertLen + 0.18, 0]} center>
        <div className="pointer-events-none whitespace-nowrap rounded border border-slate-600 bg-[#0B1220]/90 px-2 py-0.5 text-[10px] font-semibold text-slate-200 shadow">
          Fixed Bulkhead
        </div>
      </Html>

      {/* Vertical L-bracket plate (150 x 120 x t mm) */}
      <mesh position={[t / 2, vertLen / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[t, vertLen, width]} />
        <meshStandardMaterial color={plateColor} metalness={0.55} roughness={0.35} />
      </mesh>

      <Html position={[-0.3, vertLen * 0.55, width / 2 + 0.25]} center>
        <div className="pointer-events-none whitespace-nowrap rounded border border-slate-500/60 bg-[#0B1220]/90 px-2 py-0.5 text-[10px] font-semibold text-slate-200 shadow">
          Vertical Plate (150&times;120&times;{thicknessMm} mm)
        </div>
      </Html>

      {/* Horizontal L-bracket plate (200 x 120 x t mm) with downward bend */}
      {segments.map((seg, i) => (
        <mesh
          key={i}
          position={[seg.x, t / 2 + seg.yOffset, 0]}
          rotation={[0, 0, seg.rotZ]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[seg.segLen + 0.004, t, width]} />
          <meshStandardMaterial color={plateColor} metalness={0.55} roughness={0.35} />
        </mesh>
      ))}

      <Html position={[horizLen * 0.42, -0.28 + midDrop, width / 2 + 0.2]} center>
        <div className="pointer-events-none whitespace-nowrap rounded border border-slate-500/60 bg-[#0B1220]/90 px-2 py-0.5 text-[10px] font-semibold text-slate-200 shadow">
          Horizontal Plate (200&times;120&times;{thicknessMm} mm)
        </div>
      </Html>

      {/* Optional gusset reinforcement */}
      {gusset && (
        <>
          <mesh
            geometry={gussetGeo}
            position={[t, t, -Math.max(t, 0.08) / 2]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color="#38BDF8" metalness={0.5} roughness={0.4} />
          </mesh>
          <Html position={[0.42, 0.45 + t, -0.25]} center>
            <div className="pointer-events-none whitespace-nowrap rounded border border-sky-400/60 bg-[#0B1220]/90 px-2 py-0.5 text-[10px] font-semibold text-sky-300 shadow">
              Gusset Reinforcement
            </div>
          </Html>
        </>
      )}

      {/* Load patch + Oil Filter Unit riding on the deflected free end */}
      <group position={[patchX, t + patchDrop, 0]} rotation={[0, 0, patchRotZ]}>
        {/* Brass load patch (50 x 120 mm) */}
        <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
          <boxGeometry args={[patchLen, 0.04, width]} />
          <meshStandardMaterial color={brassColor} metalness={0.75} roughness={0.28} />
        </mesh>

        <Html position={[0.28, -0.08, width / 2 + 0.16]} center>
          <div className="pointer-events-none whitespace-nowrap rounded border border-amber-500/50 bg-[#0B1220]/90 px-2 py-0.5 text-[10px] font-semibold text-amber-300 shadow">
            Load Patch (50&times;120 mm)
          </div>
        </Html>

        {/* Simple brass cylinder = Oil Filter Unit */}
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.26, 0.26, 0.76, 32]} />
          <meshStandardMaterial color={brassColor} metalness={0.8} roughness={0.25} />
        </mesh>

        {/* Top cap accent */}
        <mesh position={[0, 0.82, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.24, 0.06, 32]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.85} roughness={0.2} />
        </mesh>

        <Html position={[0, 1.05, 0]} center>
          <div className="pointer-events-none whitespace-nowrap rounded border border-amber-500/60 bg-[#0B1220]/95 px-2.5 py-0.5 text-[11px] font-bold text-amber-300 shadow-lg">
            Oil Filter {loadN.toLocaleString()} N
          </div>
        </Html>
      </group>
    </group>
  );
}

export function BracketScene({
  loadN,
  thicknessMm,
  gusset,
  deflectionMm,
  isCritical,
}: BracketSceneProps) {
  return (
    <section
      aria-label="3D Bracket Visualization"
      className="relative flex min-h-[360px] flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#080E1A] shadow-lg lg:min-h-[500px]"
    >
      <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2">
        <span className="rounded-md border border-slate-700 bg-[#0B1220]/85 px-2.5 py-1 text-[11px] font-medium text-slate-300 backdrop-blur">
          3D Cantilever View &bull; Drag to orbit, scroll to zoom
        </span>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-3 z-10">
        <span className="rounded-md border border-amber-500/40 bg-[#0B1220]/90 px-2.5 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur">
          Deflection exaggerated &times;20 (not to scale)
        </span>
      </div>

      <div className="h-[420px] w-full sm:h-[480px] lg:h-[540px]">
        <Canvas
          shadows
          camera={{ position: [2.8, 1.9, 3.4], fov: 40 }}
          dpr={[1, 2]}
        >
          <color attach="background" args={['#080E1A']} />
          <ambientLight intensity={0.75} />
          <hemisphereLight args={['#E2E8F0', '#1E293B', 0.6]} />
          <directionalLight position={[4, 6, 4]} intensity={1.4} castShadow />
          <directionalLight position={[-3, 2, -3]} intensity={0.5} color="#38BDF8" />

          <BracketModel
            loadN={loadN}
            thicknessMm={thicknessMm}
            gusset={gusset}
            deflectionMm={deflectionMm}
            isCritical={isCritical}
          />

          <gridHelper args={[6, 12, '#334155', '#1E293B']} position={[0, -0.55, 0]} />
          <OrbitControls target={[0, 0.2, 0]} makeDefault enableDamping dampingFactor={0.08} />
        </Canvas>
      </div>
    </section>
  );
}
