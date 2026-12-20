---
title: "KV State and Tool Calls"
summary: "Paged attention in vLLM, prefix caching in SGLang, and what InferCept does with the KV cache during a tool call."
course: "CSE291A: Systems for LLMs and AI Agents"
order: 2
---

## How much Memory does One Context Need?

<strong class="red">KV bytes per token = 2 \* layers \* KV heads \* head dimensions \* bytes per element</strong>

## KV Cache

1. 用来储存之前Tokens在Transformer各层计算得到的Key和Value向量<strong class="red">（保存必要计算状态）</strong>
2. <strong class="red">KV Cache的大小是动态变化的</strong>，因此Serving System需要不断管理其内存分配和释放

## vLLM & Paged Attention

### vLLM

<strong>传统LLM Serving存在KV Cache的内存浪费问题，传统分配方式可能为每一个Request预留一大块连续内存，因为不知道模型最终会生成多少Tokens，可能会导致：</strong>

- <strong class="blue">Internal Fragmentation（内部碎片）：预留了足够的空间，但是实际使用的很少</strong>
- <strong class="blue">External Fragmentation（外部碎片）：GPU有足够的空闲显存，但是分散在不同位置，无法分配所需的连续大块内存</strong>

### 解决方案：Paged Attention

借鉴了操作系统的Paging（分页）思想，不再要求Request的KV Cache必须占据一大块连续内存，而是把它分成多个固定大小的Token Blocks

![Six tokens stored in two blocks of four](./images/kv-state-and-tool-calls-token-blocks.png)

#### 如何找到这些block？

<strong class="red">依靠Block Table（块映射表），模型看到的是按顺序排列的Logical Blocks但KV Cache实际可以分散存放在GPU不同位置，PagedAttention根据映射表找到对应的物理Blocks，完成Attention计算</strong>

| Logical Block | Physical Block |
| --- | --- |
| 0 | 7 |
| 1 | 2 |
| 2 | 5 |

- <strong>减少内存浪费</strong>：根据需要动态分配Blocks
- <strong>提高并发能力</strong>：同样的GPU显存可以容纳更多的Requests
- <strong>支持KV Cache Sharing</strong>：多个Request可以共享Token Blocks（如果拥有相同的prefix，就可以共享，不用重复储存）

### Copy-on-Write（写时复制）

假设LLM对于同一个Prompt生成两个不同的回答，<strong class="blue">Sequence A，B指向同一个physical Block</strong>，如果A和B要往第二个Block里面写入不同的Tokens应该怎么办？

<strong class="red">只有当某个Sequence准备修改共享Block时，才复制这个Block</strong>

![Copy-on-write in three steps](./images/kv-state-and-tool-calls-copy-on-write.png)

- 节省GPU Memory：能共享的KV Cache尽量共享
- 保证数据独立性：不同Sequence生成不同内容时，不会互相覆盖
- <strong class="red">Copy：复制需要修改的共享Block</strong>
- <strong class="red">On Write：不是一开始就复制，而是等到真正需要写入时再复制</strong>

![Slide: memory efficiency of vLLM, with KV cache usage compared against Orca](./images/kv-state-and-tool-calls-vllm-memory.png)

<small>

Chart from Kwon et al., [PagedAttention](https://arxiv.org/abs/2309.06180), 2023

</small>

## Prefix Caching & SGLang

### Prefix Caching（复用计算结果）

假设有两个请求，两个Request的论文内容完全相同，只是问题不同。当我们使用Prefix Caching，<strong class="blue">Request A正常prefill并缓存论文对应的KV Cache，而Request B可以直接复用论文的KV Cache，只prefill新的问题B</strong>

![Request B reuses the prefix KV cache of request A](./images/kv-state-and-tool-calls-prefix-caching.png)

- <strong>减少重复Prefill计算</strong>
- <strong>降低TTFT（Time to First Token）</strong>

### SGLang & RadixAttention

很多Request有不同长度的公共Prefix，系统怎么高效找到可复用部分？

<strong class="red">SGLang使用RadixAttention，通过Radix Tree组织已经缓存的Token Prefix</strong>

<strong class="blue">当一个新Request到来时：</strong>

1. <strong class="blue">在Radix Tree中寻找最长的匹配Prefix</strong>
2. <strong class="blue">复用对应的KV Cache</strong>
3. <strong class="blue">只计算剩余的新Tokens</strong>
4. <strong class="blue">将新计算的Prefix扩展到树中</strong>

![A simplified radix tree of shared prompt prefixes](./images/kv-state-and-tool-calls-radix-tree.png)

|  | KV Sharing | Prefix Caching |
| --- | --- | --- |
| 核心目的 | 减少重复存储 | 减少重复计算 |
| 典型场景 | 多个并发请求共享KV Blocks | 后来的请求复用先前计算的KV |
| 关键技术 | Block Table，Reference Count，Copy-on-Write | Prefix Matching，Cache Retention，Eviction |

## InferCept - KV Cache Management During Tool Calls

当Agent调用外部工具并等待返回结果时，应该如何处理GPU中的KV Cache？

### 三种KV Cache管理策略

| Strategy | 做法 | 主要问题 |
| --- | --- | --- |
| Discard | 删除KV Cache，后面重新计算 | Re-computation Overhead |
| Preserve | 保留KV Cache在GPU | 占用宝贵的GPU Memory |
| Swap | 暂时把KV Cache转移到CPU Memory | 数据传输开销 |

### InferCept如何进行选择？

<strong class="red">根据Tool Call的等待时间，GPU内存压力和数据传输成本，自适应地选择KV Cache管理策略</strong>

提出了统一的优化指标：

$$
\boxed{\text{Waste}=\text{Unused GPU Memory}\times\text{Time}}
$$

- 一块2GB的显存因为等待工具而闲置5秒：$Waste = 2 \times 5 = 10\ \text{GB·s}$

<strong class="red">关键：优化的是整个Serving System的资源效率，而不是单个Request的恢复速度</strong>

### InferCept如何进一步优化？

#### Chunk Recomputation

如果一次性重新计算全部KV Cache，其他正在Decode的Requests可能需要等很久。因此，这里的方法：

<strong class="blue">把重新计算分成多个Chunks，可以让Recomputation和其他请求的推理交错执行，减少长时间阻塞</strong>

```py
传统：
[        Recompute 整个 Context        ]
                  ↓
             其他请求等待

Chunk Recomputation：
[Chunk 1] → [其他请求] → [Chunk 2]
                              ↓
                         [其他请求]
                              ↓
                          [Chunk 3]
```

#### Hide Swap Latency

传统Swap：GPU - CPU - 等待Tool - CPU - GPU - Resume

<strong class="blue">InferCept通过Chunking + Pipelining，让数据传输和其他计算尽可能重叠</strong>

#### Scheduling Across Requests

当存在多个Agent Requests，都在等待Tool返回，KV Cache，Tool Delay和恢复成本都不相同：

- <strong class="red">优先将有限的 Swap Budget 分配给使用其他策略会造成较高 Waste 的请求</strong>
- <strong class="red">对剩余请求比较 Preserve 和 Discard 的预计 Waste</strong>
- <strong class="red">根据结果，将它们分别放入 Waiting、Running 或 Swapped Queue</strong>
