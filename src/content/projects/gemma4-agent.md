---
title: "Gemma 4 Developer Agent"
subtitle: "Declarative ADK Coding Agent & Eval Triage"
summary: "Declarative ADK software-engineering agent for the Kaggle Gemma 4 Developer Agent competition, backed by a 60-task stratified harness and failure-triage pipeline."
order: 4
featured: true
period: "2026"
category: "AI Agents"
tags: ["Coding Agent", "ADK", "Evaluation", "Triage"]
stack: ["ADK", "Python", "swegemma", "YAML Specs", "Kaggle"]
metrics:
  - value: "60"
    label: "Stratified Dev Tasks"
  - value: "4"
    label: "Target OSS Repos"
  - value: "4,096"
    label: "Thinking Budget Tracked"
  - value: "100%"
    label: "Fingerprint Validated"
repoUrl: "https://github.com/YufanPeter/Gemma-4-Developer-Agent"
highlights:
  - "Structured declarative ADK submission (`agent.yaml`, sub-agents, prompts, and skills) evaluated on the `swegemma` harness."
  - "Built a deterministic 60-task stratified dev benchmark across `fastapi`, `rich`, `requests`, and `httpx`."
  - "Created `triage.py`, `trace_stats.py`, and `refdiff.py` to separate reasoning failures, budget exhaustion, and reference patch divergence."
---

## Overview

Built for the Kaggle **Gemma 4 Developer Agent** competition, this project pairs a declarative ADK coding agent (`submission/agent.yaml`, `sub_agents/`, `prompts/`, `skills/`) with a rigorous local evaluation and failure-triage loop so every agent change is measured against a fixed baseline before submission.

## Evaluation & Triage Loop

Instead of iterating blindly on daily leaderboard submissions, the workflow establishes a fast, reproducible dev loop:

1. **Stratified 60-Task Dev Set**: Sampled proportionally across the 129 public `swegemma` tasks (`fastapi` 31, `rich` 22, `requests` 6, `httpx` 1) and ordered so even truncated prefix runs remain repo-balanced.
2. **Fingerprint-Verified Packaging (`scripts/package_submission.py`)**: Validates the declarative ADK bundle and prints a deterministic build fingerprint that is checked inside the Kaggle execution notebook.
3. **Automated Failure Triage (`eval/`)**:
   - `eval/triage.py` compares predicted patches against `tasks.jsonl` reference patches to isolate localization errors vs. edit synthesis bugs.
   - `eval/trace_stats.py` profiles step counts, tool call patterns, and thinking-token budget usage (`--thinking-budget 4096`).
   - `eval/refdiff.py` inspects structural patch differences across runs (`dev60_baseline` vs. candidate iterations).
