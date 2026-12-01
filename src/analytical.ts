import { APP_CONFIG } from './config';

export type BracketStatus = 'NOMINAL' | 'CRITICAL';

export interface AnalyticalInput {
  loadN: number;
  thicknessMm: number;
  gusset: boolean;
}

export interface AnalyticalResult {
  bMm: number;
  LMm: number;
  EMPa: number;
  syMPa: number;
  momentNmm: number;
  inertiaMm4: number;
  bendingStressMPa: number;
  shearStressMPa: number;
  vonMisesMPa: number;
  deflectionMm: number;
  fos: number;
  massKg: number;
  fosPass: boolean;
  deflectionPass: boolean;
  status: BracketStatus;
}

const B_MM = 120;
const L_NO_GUSSET_MM = 200;
const L_GUSSET_MM = 140;
const E_MPA = 200000;
const SY_MPA = 250;
const HORIZONTAL_LEN_MM = 200;
const VERTICAL_LEN_MM = 150;
const GUSSET_LEG_MM = 60;
const STEEL_DENSITY_KG_MM3 = 7.85e-6;

/**
 * Computes structural response for the L-bracket under downward cantilever load.
 * Baseline check (P=1500 N, t=10 mm, gusset=false):
 *   sVM ≈ 150.04 MPa, delta = 2.00 mm, FoS ≈ 1.67 (both targets fail).
 */
export function calculateBracketMetrics({
  loadN,
  thicknessMm,
  gusset,
}: AnalyticalInput): AnalyticalResult {
  const P = Math.max(0, loadN);
  const t = Math.max(1, thicknessMm);
  const L = gusset ? L_GUSSET_MM : L_NO_GUSSET_MM;

  const M = P * L;
  const I = (B_MM * Math.pow(t, 3)) / 12;
  const sB = (M * (t / 2)) / I;
  const tau = (1.5 * P) / (B_MM * t);
  const sVM = Math.sqrt(sB * sB + 3 * tau * tau);
  const delta = (P * Math.pow(L, 3)) / (3 * E_MPA * I);
  const fos = sVM > 0 ? SY_MPA / sVM : Infinity;

  const plateVolumeMm3 = (HORIZONTAL_LEN_MM + VERTICAL_LEN_MM) * B_MM * t;
  const gussetVolumeMm3 = gusset ? 0.5 * GUSSET_LEG_MM * GUSSET_LEG_MM * t : 0;
  const massKg = (plateVolumeMm3 + gussetVolumeMm3) * STEEL_DENSITY_KG_MM3;

  const fosPass = fos >= APP_CONFIG.targets.minFoS;
  const deflectionPass = delta <= APP_CONFIG.targets.maxDeflectionMm;
  const status: BracketStatus = fosPass && deflectionPass ? 'NOMINAL' : 'CRITICAL';

  return {
    bMm: B_MM,
    LMm: L,
    EMPa: E_MPA,
    syMPa: SY_MPA,
    momentNmm: M,
    inertiaMm4: I,
    bendingStressMPa: sB,
    shearStressMPa: tau,
    vonMisesMPa: sVM,
    deflectionMm: delta,
    fos,
    massKg,
    fosPass,
    deflectionPass,
    status,
  };
}
