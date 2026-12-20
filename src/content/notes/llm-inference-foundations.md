---
title: "LLM Inference Foundations"
summary: "Attention, prefill and decode, the KV cache, latency and throughput, and continuous batching."
course: "CSE291A: Systems for LLMs and AI Agents"
order: 1
---

## Transformer Basics

### General Attention

1. Query：我想找到什么信息
2. Key：每条信息有什么特征，用什么来匹配
3. Value：每条信息实际提供什么内容

$$
\begin{aligned}&\text{Step 1: Key and Value Projection}\\&K=XW_K,\qquad V=XW_V\\[8pt]&\text{Step 2: Alignment Score}\\&e_{ij}=\frac{q_i k_j^T}{\sqrt{D}}\\&E=\frac{QK^T}{\sqrt{D}}\\[8pt]&\text{Step 3: Softmax Normalization}\\&a_{ij}=\frac{\exp(e_{ij})}{\sum_{t=1}^{N}\exp(e_{it})}\\&A=\operatorname{softmax}(E)\\[8pt]&\text{Step 4: Weighted Sum of Values}\\&y_i=\sum_{j=1}^{N}a_{ij}v_j\\&Y=AV\\[8pt]&\boxed{\operatorname{Attention}(Q,K,V)=\operatorname{softmax}\left(\frac{QK^T}{\sqrt{D}}\right)V}\end{aligned}
$$

#### Key Value Projection

<strong>$W_K$：将输入映射为Key，用于匹配Query</strong>

<strong>$W_V$：将输入映射为Value，用于提供最终输出的信息</strong>

用两个不同的矩阵是因为用于判断信息是否相关的特征，不一定与最终需要提取的内容相同。

<strong class="red">K 和 V 来自同一个输入，但经过不同的投影矩阵，可以表示不同的信息。</strong>

#### Alignment Score

<strong>这一步计算Query与每一个Key的相关性，分数越高意味着Query和对应Key在当前模型表示空间中的匹配程度越高</strong>

为什么要除以 $\sqrt D$?

<strong class="red">因为向量维度越高，点积的尺度通常越大。通过放缩可以避免softmax过早饱和，使训练更稳定</strong>

#### Softmax Normalization

$$
a_{ij}=\frac{\exp(e_{ij})}{\sum_{t=1}^{N}\exp(e_{it})}
$$

上一步得到的是原始匹配分数，而不是attention weights，<strong>这里使用softmax会将它们转换为非负，总和为1的权重</strong>

#### Weighted Sum of Values

$$
y_i=\sum_{j=1}^{N}a_{ij}v_j
$$

最后一步是根据Attention weights对所有value向量进行加权求和。Attention是根据相关性，将多个Token的信息融合成新的representation

### Self-Attention

在Self-Attention中，同一个输入X分别通过三个不同的Learnable Projection得到Q，K，V。<strong class="red">目的是让序列中各个Token融合上下文信息</strong>

$$
\begin{aligned}&\text{Step 1: Q, K, V Projection}\\&Q=XW_Q,\quad K=XW_K,\quad V=XW_V\\[8pt]&\text{Step 2: Attention Scores}\\&e_{ij}=\frac{q_i k_j^T}{\sqrt{d_k}}\\&E=\frac{QK^T}{\sqrt{d_k}}\\[8pt]&\text{Step 3: Softmax Normalization}\\&a_{ij}=\frac{\exp(e_{ij})}{\sum_{t=1}^{N}\exp(e_{it})}\\&A=\operatorname{softmax}(E)\\[8pt]&\text{Step 4: Weighted Sum}\\&y_i=\sum_{j=1}^{N}a_{ij}v_j\\&Y=AV\\[8pt]&\boxed{\operatorname{SelfAttention}(X)=\operatorname{softmax}\left(\frac{XW_Q(XW_K)^T}{\sqrt{d_k}}\right)XW_V}\end{aligned}
$$

1. 每一个Token都有自己的Q，K，V
2. 每个Token都会得到新的representation
3. Self-Attention是KV Cache的基础，在autoregressive generation中，已经处理过的Tokens的K，V通常可以缓存，后续生成无需重复计算

<strong class="red">General Attention 让 Query 从一组 Key/Value 中获取信息；Self-Attention 则让同一序列中的每个 Token，通过关注其他 Token 来更新自己的上下文表示</strong>

### Multi-Head Attention

这里不是简单地将原始输入矩阵X切成几块，而是通过不同的可学习投影矩阵，将X映射到不同的表示子空间

$$
\begin{aligned}&\text{Step 1: Independent Q, K, V Projections}\\&Q_i=XW_i^Q,\quad K_i=XW_i^K,\quad V_i=XW_i^V\\[8pt]&\text{Step 2: Attention for Each Head}\\&head_i=\operatorname{softmax}\left(\frac{Q_iK_i^T}{\sqrt{d_k}}\right)V_i\\[8pt]&\text{Step 3: Concatenate All Heads}\\&H=\operatorname{Concat}(head_1,\ldots,head_h)\\[8pt]&\text{Step 4: Output Projection}\\&\boxed{\operatorname{MultiHead}(X)=HW_O}\end{aligned}
$$

<strong>为什么要Multi-Head而不是一个大Head？</strong>

<strong class="red">最主要的目的是让模型在不同的表示子空间中学习不同的Token关联关系</strong>

<strong class="red">多组独立的Attention Weights可以同时捕获多种关联模型，多个Head输出拼接并投影</strong>

## LLM Inference Background

1. Iterative Generation：模型一次生成迭代会为每条正在处理的序列预测一个新的 Token
2. Autoregressive Generation：<strong class="red">自回归生成，预测下一个 Token 时，依赖已有的 Prompt Tokens 和之前生成的 Tokens</strong>
3. Stopping Conditions：<strong>End of Sequence / Maximum Generation Length</strong>

![Tokens generated one per iteration until the end token](./images/llm-inference-foundations-generation.png)

### Prefill and Decoding Stages

1. Prefill：<strong class="blue">同时计算所有 Prompt Tokens 的上下文化表示，使用最后一个 Token 的 Hidden State 预测第一个新 Token，并建立 KV Cache</strong>
2. Decode：<strong class="blue">仅计算最新 Token 的新表示，利用 KV Cache 访问历史信息，然后预测下一个 Token</strong>

### KV Cache

<strong>KV Cache就是在LLM推理时，缓存历史Tokens在每个Transformer Layer中计算出的Key和Value，避免后续生成时重复计算</strong>

![Prefill fills the KV cache; decode reuses it for one new token](./images/llm-inference-foundations-prefill-decode.png)

<strong>为什么只缓存K，V不缓存Q？</strong>

<strong class="red">在处理新token时，不需要重新读取历史Queries，因为历史位置的Attention输出已经计算过了。并且Causal Attention保证了新token的加入不会改变历史token已经计算出的表示，所以历史K，V可以安全复用</strong>

<strong>为什么KV Cache会占用大量GPU Memory？</strong>

1. <strong class="red">每个Transformer Layer都需要保存独立K，V</strong>
2. <strong class="red">每生成一个Token，都需要新增加的K，V</strong>
3. <strong class="red">多个并发请求通常需要维护自己的KV Cache</strong>

### Inference Performance

#### Latency（延迟：一次请求需要多长时间）

描述用户等待模型输出所花费的时间，由于LLM是逐token生成的，延迟分为两个部分

1. <strong>TTFT（Time to First Token）</strong>：从请求到达到收到第一个输出token的时间
   - Queueing Time：等待GPU调度
   - Prefill Time：等待输入Prompt
   - First Token Delivery：第一个Token的生成与传输开销
2. <strong>TPOT（Time Per Output Token）</strong>：模型输出第一个token之后，后续tokens之间的平均生成时间，主要反映的是Decode阶段的速度

![Timeline with a TTFT of 400 ms and a TPOT of 100 ms](./images/llm-inference-foundations-ttft-tpot.png)

Example：TTFT = 400ms，TPOT：100ms，Output Tokens = 5

<strong class="red">Latency = 400 + 4 \* 100 = 800ms</strong>

这里乘4是因为TTFT已经包含了第一个token的时间，所以只剩下四个token间隔

#### Throughput（吞吐量：系统每秒可以生成多少tokens）

衡量的是整个推理系统单位时间内完成的工作量

$$
\text{Throughput}=\frac{\text{Total Output Tokens}}{\text{Elapsed Time}}
$$

### Request Batching & Batch Size

1. Request Batching：<strong>将多个独立请求的tokens组织在同一次模型Forward Pass计算中，GPU可以在一次Forward Pass中并行处理不同请求的tokens，但是不会拼成一段共同的上下文，每个请求仍然独立计算attention，不会访问其他请求的KV Cache</strong>
2. Batch Size：
   - Request Batch Size：一次迭代中处理的请求数量
   - Token Batch Size：一次迭代中实际处理的token总数

### Model Bandwidth Utilization (MBU)

MBU衡量的是GPU实际使用的显存带宽，占GPU理论峰值显存带宽的比例

Memory Bandwidth（内存带宽）：指的是GPU单位时间内能够传输多少数据，通常用GB/s，TB/s

![Throughput against batch size, bandwidth bound and then compute bound](./images/llm-inference-foundations-mbu.png)

### Static Batching（静态批处理）

<strong class="red">假设GPU同时执行三个Requests，新的Request必须等待当前整个Batch完成之后才能进入下一批</strong>

随着请求的提前结束，GPU的有效利用率逐渐降低

### Continuous Batching（连续批处理）

<strong class="red">不需要等待整个Batch完成，而是在每次生成迭代结束之后，允许scheduler重新安排请求</strong>

![Static batching compared with continuous batching](./images/llm-inference-foundations-continuous-batching.png)

<small>

Source: Anyscale

</small>
