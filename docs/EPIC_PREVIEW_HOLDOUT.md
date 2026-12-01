# EPIC preview holdout audit (2026-12-01)

Using the existing NASA EPIC manifest for 2024-01-01, hold out each of 11 interior frames in turn. Compare time-weighted linear interpolation from adjacent observations, previous-observation persistence, and the channel mean of all remaining observations. No endpoint extrapolation is included. Interpolation and the training mean use future observations, so this is offline reconstruction, not a real-time forecast comparison.

| Method | Red RMSE | Green RMSE | Blue RMSE |
|---|---:|---:|---:|
| Linear | 0.004376 | 0.004111 | 0.003824 |
| Previous | 0.006294 | 0.005806 | 0.005507 |
| Training mean | 0.006444 | 0.005169 | 0.006031 |

Linear interpolation has lower descriptive RMSE in each channel in this one sequence. Adjacent folds share observations; this is not an independent statistical significance test. Preview values are display-adjusted and are not radiance, vegetation or biosignature measurements. No new images were downloaded.

Run `node scripts/epic-preview-holdout.mjs` and `node --test tests/epic-preview-holdout.test.mjs`. [Full residual ledger](../research/epic-preview-holdout.json). Equivalent numerical calculations were executed on the retained manifest; standalone tests and remote CI are not yet verified. AI-assisted code preparation.
