---
title: "PI-TransODE"
subtitle: "Physics-Informed Continuous-Time Forecasting"
summary: "Empirical study of Neural ODEs, Time-aware Transformers, and Clausius–Clapeyron physics-informed losses on irregularly sampled climate time series."
order: 6
featured: false
period: "2026"
category: "Research & ML"
tags: ["Neural ODE", "Time Series", "Physics-Informed ML", "PyTorch"]
stack: ["PyTorch", "torchdiffeq", "Transformer", "SciPy", "Matplotlib"]
metrics:
  - value: "10–60%"
    label: "Missingness Regimes"
  - value: "6"
    label: "Model Architectures"
  - value: "2009–2016"
    label: "Jena Climate Series"
  - value: "λ Stress"
    label: "Rigorous Ablation"
repoUrl: "https://github.com/YufanPeter/PI-TransODE"
highlights:
  - "Evaluated Persistence, Harmonic Regression, Transformer, NeuralODE, TransODE, and Physics-Informed variants under irregular sampling."
  - "Formulated a Clausius–Clapeyron thermodynamic consistency penalty linking temperature, relative humidity, and dew point."
  - "Conducted a rigorous λ-stress ablation proving continuous-time Neural ODE dynamics drive gains while naive PI penalties are not uniformly beneficial."
---

## Research Question

Real-world environmental sensors drop observations irregularly. Discrete-step sequence models struggle when intervals vary widely, raising two questions:
1. Do continuous-time **Neural ODE** latent dynamics (with GRU or time-aware Transformer encoders) outperform discrete baselines as missingness increases from `10%` to `60%`?
2. Does adding a **Physics-Informed (PI)** Clausius–Clapeyron thermodynamic consistency loss between air temperature, relative humidity, and dew point improve generalization?

## Architecture Suite & Unified Training CLI

Built a reproducible benchmarking framework (`preprocess.py`, `train.py`, `tune_ode_models.py`, `smoke_test.py`) on the Jena Climate dataset (2009–2016, 10-minute intervals) comparing:

- **Classical & Discrete Baselines**: `PersistenceBaseline`, least-squares `PeriodicBaseline`, and `TransformerBaseline`.
- **Continuous-Time Models**: `NeuralODE` (GRU encoder + `torchdiffeq` ODE solver) and `TransODE` (time-aware Transformer encoder + Neural ODE).
- **Physics-Informed Variants**: `PI-ODE`, `PI-Transformer`, and `PI-TransODE` augmented with a differentiable Clausius–Clapeyron self-consistency loss weighted by `λ`.

## Key Empirical Finding

Through controlled hyperparameter sweeps and a dedicated **λ stress test**, we found that the **Neural ODE with the physics penalty disabled (`λ = 0`)** consistently achieves the strongest accuracy under low-to-moderate missingness (`10%–40%`), while plain `NeuralODE` wins at extreme `60%` missingness—demonstrating transparently that the current PI formulation is not uniformly beneficial and isolating continuous-time representation as the primary driver of accuracy.
