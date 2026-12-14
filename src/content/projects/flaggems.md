---
title: "FlagGems"
subtitle: "Open-Source Triton Operator Library · BAAI"
summary: "Open-source contributor to BAAI's FlagGems (1.1k stars), a cross-hardware Triton operator library for LLMs — 16 merged PRs on GPU kernels, tests, and benchmarks, 1.2× faster than PyTorch CUDA kernels."
order: 5
featured: true
orgLogo: "/images/flagos.png"
orgLogoInvertDark: true
period: "Jul 2026"
category: "Systems & Infra"
tags: ["Triton", "GPU Kernels", "Open Source", "PyTorch"]
stack: ["Triton", "PyTorch", "CUDA", "Python", "pytest"]
metrics:
  - value: "16"
    label: "Merged PRs"
  - value: "1.2×"
    label: "Speedup vs PyTorch CUDA"
  - value: "1.1k"
    label: "Repo Stars"
  - value: "20+"
    label: "Issues Found in 200 PRs"
repoUrl: "https://github.com/flagos-ai/FlagGems"
secondaryRepoUrl: "https://github.com/flagos-ai/FlagGems/pulls?q=is%3Apr+author%3AYufanPeter"
secondaryRepoLabel: "My PRs"
highlights:
  - "Merged 16 PRs on Triton GPU kernels, tests, and benchmarks across normalization, activation, and elementwise ops, achieving 1.2× speedup over PyTorch CUDA kernels."
  - "Implemented new fused/normalization kernels (e.g. _batch_norm_with_update, _addmm_activation) and migrated core operators into modular ops/ layouts."
  - "Built a PR review agent skill pairing static checks with agent diagnosis and sandboxed fixes, surfacing 20+ issues across 200 PRs."
---

## Triton Kernel Contributions

Merged 16 pull requests to [`flagos-ai/FlagGems`](https://github.com/flagos-ai/FlagGems), a cross-hardware Triton operator library for large language models:

- Implemented new Triton kernels for fused/normalization operators including `_batch_norm_with_update`, `_batch_norm_with_update_functional`, `_batch_norm_impl_index`, `_addmm_activation`, and `_assert_tensor_metadata`.
- Migrated and refactored core operators (`_log_softmax_backward_data`, `absolute_`, `arccosh`, `hardsigmoid`, `hardswish`, `hardtanh`, `take`, `log_`, `sign`, `sgn`) into modular `ops/` layouts.

## PR Review Agent Skill

To scale review quality across high-volume kernel PRs, I built [`FlagGems-PR-Review`](https://github.com/YufanPeter/FlagGems-PR-Review): a deterministic static/CI verification suite wrapped in an interactive agent skill, which surfaced 20+ issues across 200 PRs:

| Script | Verification / Automation Scope |
| :--- | :--- |
| `check_is_cuda.py` | Detects disallowed `is_cuda` assumptions breaking cross-chip portability |
| `check_block_size.py` | Flags hardcoded `tl.arange(0, literal)` inside `@triton.jit` kernels |
| `check_skipif.py` | Audits `@pytest.mark.skipif` guards for stale or unjustified skip reasons |
| `check_init_registration.py` & `check_operators_yaml.py` | Enforces alphabetical registration in `__all__` and `operators.yaml` |
| `check_python_op.py` | Parses CI failure logs to isolate failing operator root causes |
| `fix_code_style_v2.py` | Two-phase `dry-run` → `apply` formatting via `black`, `isort`, `flake8`, and `mypy` |
| `generate_report.py` | Produces structured `single-review`, `single-final`, and `batch` audit reports |

Every remediation follows a strict **detect → propose → approve → fix → verify** gate inside a temporary clone, committing only after all checks pass green.
