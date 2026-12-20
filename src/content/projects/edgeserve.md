---
title: "Memory-Aware Agent Serving"
context: "Individual Project"
summary: "Serves concurrent agents on one NVIDIA A10G under a fixed KV budget — prefix-KV forking for the shared system prompt, peak-KV admission control, and selective KV trimming."
order: 1
featured: true
orgLogo: "/images/ucsd-seal.svg"
period: "Oct – Dec 2026"
category: "Systems & Infra"
tags: ["Agent Serving", "KV Cache", "llama.cpp", "LLM Systems"]
stack: ["Python", "llama.cpp", "AWS EC2 (A10G)", "Prometheus", "Grafana"]
metrics:
  - value: "~60%"
    label: "Less KV per Agent"
  - value: "0"
    label: "Pool Overflows / 10,500 Tasks"
  - value: "+20.7%"
    label: "Goodput"
  - value: "−26%"
    label: "p99 Latency"
repoUrl: "https://github.com/YufanPeter/Memory-Aware-Agent-Edge-Serving"
demoPath: "/agent-serving"
highlights:
  - "Deduplicates the 1.4k-token shared system prompt via a llama-server patch that forks prefix KV, plus peak-KV admission — cutting per-agent KV by ~60%."
  - "Debugged a slot-fork accounting race down to zero KV-pool overflows across 10,500 tasks, monitored with Prometheus + Grafana."
  - "Selective KV trimming ranks retrieved sentences with BM25 and trims low-value spans in place without full re-prefill."
---

## Problem

Multi-turn ReAct agents on HotpotQA routinely pull ten paragraphs per search step. The model needs that evidence immediately to decide the next action, but leaving every retrieved sentence resident in the GPU KV cache across remaining turns starves concurrent agents and shrinks total throughput.

## System Mechanisms

EdgeServe coordinates concurrent agent workers pinned to `llama.cpp` slots over a shared physical KV pool:

1. **Admission Control (`edgeserve/kvm.py`)** — Admits agents only while projected peak demand fits within *ρ* × pool size. Before each model call, checks resident demand against the physical budget and reclaims space or queues cleanly.
2. **Prefix Sharing (`tools/llama_patch/fork_slot.diff`)** — Forks a cached system prompt directly into worker slots so shared instruction tokens occupy memory once.
3. **Sentence Selection (`edgeserve/selection.py`)** — After the model consumes a retrieval observation, scores individual sentences against the question and prior reasoning trace using BM25 (targeting 30% retention in the main configuration).
4. **In-Place KV Trimming (`edgeserve/kvtrim.py`)** — Maps pruned text spans back to token ranges, verifies token alignment, and patches `llama.cpp` slot state (`trim_slot.diff`) to shift later KV positions in place without recomputing retained tokens.

## Benchmark Results

Evaluated on HotpotQA (70% long / 30% short retrieval mix) with `Qwen2.5-7B-Instruct` (`Q4_K_M`) on `llama.cpp` `b11960`, single NVIDIA A10G, and a `16,384`-token shared KV pool:

| Experiment | Metric | Managed Baseline | Selective KV |
| :--- | :--- | ---: | ---: |
| Peak capacity (200 tasks) | Goodput (exact matches / min) ↑ | 27.80 ± 0.52 | **33.55 ± 0.66** |
| Peak capacity (200 tasks) | Answer F1 ↑ | 0.627 | **0.638** |
| 80% load | Task latency p50 ↓ | 11.5 s | **10.0 s** |
| 80% load | Task latency p95 ↓ | 30.0 s | **23.2 s** |
| 80% load | Task latency p99 ↓ | 38.6 s | **28.5 s** |
| 80% load | Answer F1 ↑ | 0.610 | **0.621** |

- **+20.7% peak goodput** over the tuned KV-aware baseline without hurting answer quality.
- **26% lower p99 tail latency** under sustained load (38.6 s → 28.5 s), with full replay and observability tooling (`Prometheus` + `Grafana` dashboards and trace replay).
- **Zero KV-pool overflows across 10,500 tasks** after fixing a slot-fork accounting race.
