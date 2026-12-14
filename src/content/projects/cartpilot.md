---
title: "CartPilot"
subtitle: "Multimodal E-commerce AI Agent"
summary: "Native SwiftUI and FastAPI conversational shopping assistant combining text, voice, and image search with hybrid RAG and deterministic tool orchestration."
order: 2
featured: true
period: "May – Jun 2026"
category: "Multimodal & RAG"
tags: ["Multimodal RAG", "Function Calling", "iOS / SwiftUI", "SSE"]
stack: ["FastAPI", "SwiftUI", "Chroma", "BM25", "SQLite", "SSE"]
metrics:
  - value: "+14%"
    label: "Recall@5"
  - value: "+6%"
    label: "NDCG@5"
  - value: "100%"
    label: "Structured R@10"
  - value: "7"
    label: "Deterministic Tools"
award: "ByteDance Outstanding Project Award · Top 12% (9 / 80)"
repoUrl: "https://github.com/YufanPeter/E-commerce-AI-Agent"
image: "/images/cartpilot-handdrawn-pipeline-v4.png"
imageAlt: "CartPilot pipeline: text and voice enter a function router while images use VLM extraction and bypass routing; seven deterministic tools query SQLite and hybrid retrieval, streaming ToolResult over SSE to SwiftUI."
highlights:
  - "Router → Tool → Composer architecture ensures LLMs never hallucinate prices, inventory, or cart mutations."
  - "Supports text, Chinese speech recognition, camera/photo search, multi-turn refinement, and side-by-side comparison."
  - "Fuses Chroma vector search, BM25 lexical ranking, hard SQL/metadata constraints, RRF, and multimodal image fusion."
---

## Challenge

Conversational shopping involves messy, incomplete inputs—text constraints, voice queries, follow-up budget tweaks, and product photos—while demanding strict factual accuracy. A generative model must interpret intent cleanly without ever inventing SKU prices, stock counts, or cart state.

## Architecture: Router → Tool → Composer

CartPilot separates natural-language interpretation from deterministic execution and database truth:

- **Function-Calling Router**: Selects one of seven deterministic tools (`recommend`, `refine`, `compare`, `product_detail`, `cart`, `clarify`, `fallback`) and rewrites context-dependent queries.
- **Image Search Bypass**: Product photos trigger VLM query extraction directly and enter recommendation with fused `60%` text relevance and `40%` multimodal image similarity.
- **SQLite Source of Truth**: Product metadata, true SKU price ranges, stock availability, user preferences, and persistent cart state live in SQLite rather than LLM context.
- **Structured `ToolResult` + SSE**: FastAPI streams status, metadata, structured product cards, memory updates, and narrative tokens over Server-Sent Events so the SwiftUI client renders interactive product cards immediately.

## Five-Stage Hybrid Retrieval

1. **Understand** — Parse category, price ceiling, brands, negative exclusions (e.g., *"no watch bands"*), and soft preferences.
2. **Hard Filter** — Enforce structured Chroma filters, negative constraints, and exact SKU price bounds before scoring.
3. **Hybrid Retrieve** — Combine Chroma dense vector similarity with BM25 lexical matching via Reciprocal Rank Fusion (RRF).
4. **Rerank** — Optionally reorder evidence chunks and aggregate into product-level candidates.
5. **Visual Fusion** — Blend text and image similarity embeddings in a shared multimodal vector space with automatic fallback across providers.
