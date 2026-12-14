---
title: "FlagGems & PR Review Skill"
subtitle: "Triton GPU Operators & Automated PR Verification"
summary: "Open-source Triton operator contributions to FlagGems (10 merged PRs) alongside an automated 8-script PR review, CI triage, and safe fix workflow skill."
order: 5
featured: true
period: "2026"
category: "Systems & Infra"
tags: ["Triton", "GPU Kernels", "Developer Tools", "Agent Skill"]
stack: ["Triton", "PyTorch", "Python 3.11", "GitHub CLI", "Agent Skill"]
metrics:
  - value: "10"
    label: "Merged FlagGems PRs"
  - value: "8"
    label: "Automated Check/Fix Scripts"
  - value: "5-Stage"
    label: "Approve-Before-Fix Loop"
  - value: "Multi-Chip"
    label: "CUDA-Agnostic Checks"
repoUrl: "https://github.com/YufanPeter/FlagGems-PR-Review"
secondaryRepoUrl: "https://github.com/flagos-ai/FlagGems/pulls?q=is%3Apr+author%3AYufanPeter"
secondaryRepoLabel: "View FlagGems PRs"
highlights:
  - "Implemented and migrated PyTorch/ATen operators in Triton for FlagGems (10 merged PRs, 16 authored PRs across normalization, activation, and elementwise ops)."
  - "Built an automated PR review toolset catching `is_cuda` cross-chip violations, hardcoded `tl.arange` block sizes, invalid `skipif` markers, and CI op failures."
  - "Packaged into a human-in-the-loop Claude skill enforcing `detect → propose → approve → fix → verify` in isolated temporary clones."
---

## Open-Source Triton Contributions (`FlagGems`)

Contributed 16 pull requests (10 merged) to [`flagos-ai/FlagGems`](https://github.com/flagos-ai/FlagGems), a cross-hardware Triton operator library for large language models:

- Implemented new Triton kernels for fused/normalization operators including `_batch_norm_with_update`, `_batch_norm_with_update_functional`, `_batch_norm_impl_index`, `_addmm_activation`, and `_assert_tensor_metadata`.
- Migrated and refactored core operators (`_log_softmax_backward_data`, `absolute_`, `arccosh`, `hardsigmoid`, `hardswish`, `hardtanh`, `take`, `log_`, `sign`, `sgn`) into modular `ops/` layouts.

## Automated PR Review Automation (`FlagGems-PR-Review`)

To scale review quality across high-volume kernel PRs, I built a deterministic static/CI verification suite and wrapped it in an interactive agent skill:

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
