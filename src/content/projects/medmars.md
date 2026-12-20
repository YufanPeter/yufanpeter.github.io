---
title: "Multi-Agent Medical Assistant"
context: "Individual Project"
summary: "Safety-aware LangGraph medical assistant coordinating specialized diagnosis, medication GraphRAG, general medical QA, and vision agents."
order: 3
featured: true
orgLogo: "/images/ucsd-seal.svg"
period: "Jan – Mar 2026"
category: "AI Agents"
tags: ["LangGraph", "GraphRAG", "LoRA", "Medical AI"]
stack: ["LangGraph", "PyTorch", "FAISS", "BM25", "LoRA", "Qwen2-VL-7B"]
metrics:
  - value: "96.5%"
    label: "Hit@5"
  - value: "0.81"
    label: "MRR"
  - value: "0.845"
    label: "NDCG@5"
  - value: "47K"
    label: "Medical QA Records"
repoUrl: "https://github.com/Cruise-pp/MedMARS"
demoPath: "/medical-agent"
image: "/images/medmars-handdrawn-pipeline-v4.png"
imageAlt: "MedMARS pipeline: orchestrator handles safety, intent routing, and query rewriting; optional Vision Agent precedes Diagnosis, Medication GraphRAG, or General QA agents; evidence merges into a faithfulness-checked synthesizer."
highlights:
  - "Separates safety triage, intent routing, specialist reasoning, and faithfulness-checked response synthesis."
  - "Combines LoRA-tuned Mistral-7B (DDXPlus), LoRA-tuned Qwen2-VL-7B, DrugBank SQLite GraphRAG, and MedQuAD FAISS+BM25."
  - "Implements dynamic CPU–GPU model memory swapping and rolling clinical conversation summaries."
---

## Challenge

Medical queries span distinct reasoning modalities: symptom triage, pairwise drug–drug interactions, evidence-backed general QA, and clinical image analysis. Routing all of them through a single monolithic prompt risks unsafe advice, weak grounding, and brittle multi-turn behavior.

## Multi-Agent Graph

MedMARS models the workflow as an explicit state graph in **LangGraph**:

- **Orchestrator**: Performs emergency/self-harm safety classification, information-gathering arbitration, intent routing, and context-aware query rewriting.
- **Vision Agent (Optional)**: Runs LoRA fine-tuned `Qwen2-VL-7B-Instruct` on uploaded medical images to extract structured clinical observations for downstream reasoning.
- **Diagnosis Agent**: Evaluates symptom completeness, triggers follow-up clarification questions when under-specified, and invokes LoRA fine-tuned `Mistral-7B` trained on DDXPlus.
- **Medication Agent**: Resolves drug entities against DrugBank and performs pairwise drug–drug interaction retrieval over SQLite GraphRAG.
- **General QA Agent**: Retrieves evidence across 47K MedQuAD records via FAISS dense search, BM25 sparse search, RRF fusion, and a confidence gate.
- **Faithfulness-Aware Synthesizer**: Consolidates findings with rolling clinical memory and flags unsupported or low-confidence claims.

## Systems Engineering

- **Safety Bypass**: Emergency and self-harm queries short-circuit generative knowledge agents immediately with fixed safety guidance.
- **Dynamic Memory Scheduling**: Diagnosis (`Mistral-7B`) and vision (`Qwen2-VL-7B`) adapters dynamically swap between CPU and GPU memory to keep single-node multi-model inference stable.
