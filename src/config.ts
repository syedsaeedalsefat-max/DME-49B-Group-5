export interface TeamMember {
  slot: string;
  name: string;
  id: string;
  role: string;
}

export const APP_CONFIG = {
  course: 'DME49B',
  group: 'Group 05',
  appName: 'DME49B Group 05 — Lube-Oil Filter Bracket Simulator',
  projectTitle:
    'Design Improvement of a Lubricating-Oil Purifier Feed Strainer & Filter Unit Support Bracket',
  targets: {
    minFoS: 2.0,
    maxDeflectionMm: 1.0,
  },
  defaults: {
    loadN: 1500,
    thicknessMm: 10,
    gusset: false,
    muted: false,
  },
  limits: {
    loadMinN: 0,
    loadMaxN: 3000,
    loadStepN: 50,
    thicknessMinMm: 5,
    thicknessMaxMm: 20,
    thicknessStepMm: 0.5,
  },
  storageKeys: {
    load: 'dme49b_g05_load',
    thickness: 'dme49b_g05_thickness',
    gusset: 'dme49b_g05_gusset',
    muted: 'dme49b_g05_muted',
  },
  team: [
    {
      slot: 'S1',
      name: 'MUHAMMAD AWWALUDEEN BIN FAUZAN',
      id: 'ALAM024119',
      role: 'Geometry',
    },
    {
      slot: 'S2',
      name: 'MUHAMMAD HADI IMAN BIN HARUN',
      id: 'ALAM024092',
      role: 'Simulation',
    },
    {
      slot: 'S3',
      name: 'MUHAMMAD NABIL HAKIM BIN IZAMANISHAM',
      id: 'ALAM024116',
      role: 'Animation',
    },
  ] as TeamMember[],
} as const;
