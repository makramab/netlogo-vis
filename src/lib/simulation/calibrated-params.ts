/**
 * Calibrated stress model parameters.
 *
 * Fit via 300,000-iteration Monte Carlo random search against 53 ground-truth
 * route segments (paper §2.3.7, §4.1). Source of truth: the ABM repo's
 * `results/calibration/calibration_best_params.json`, produced by
 * `calibrate_stress_model_v2.py` — same values as
 * `manhattan_stress_abm_v2.nlogo`'s `set-default-parameters`. 90.6% accuracy
 * (48/53 segments).
 */
export const CALIBRATED_PARAMS = {
  wTraffic: 0.14779689921183028,
  wVisibility: 0.6009151624505564,
  wNoSignal: 0.11484345070548706,
  wBigRoad: 0.3358962001940351,
  wNoMedian: 0.11873319839007015,
  wComplex: 0.47018226216777775,
  shadowDampen: 0.35484188337412553,
  wAir: 0.4336150444357795,
  wCrowd: 0.10333501586160557,
  wNoise: 0.19894230101399862,
  wSunRelief: -0.40929156406107264,
  stressThreshold: 1.3297268521475374,
  reliefThreshold: 0.9877223422774379,
  buildupRate: 0.40216994241620396,
  decayRate: 0.3551453671176925,
  fatigueCap: 0.18908178080841218,
  contrastStrength: 0.24030391495300513,
} as const

export const STRESS_THRESHOLD = CALIBRATED_PARAMS.stressThreshold
export const RELIEF_THRESHOLD = CALIBRATED_PARAMS.reliefThreshold
