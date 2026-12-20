---
title: "GPU Architecture and Kernel Programming"
summary: "How a GPU runs a kernel, the memory hierarchy, FlashAttention, and kernel fusion."
course: "CSE291A: Systems for LLMs and AI Agents"
order: 3
---

## GPU Architecture & Execution Model

当我们在PyTorch中执行一个LLM Operator时，GPU是如何完成计算的？

### CPU Host & GPU Device

<span class="blue">CPU & GPU & GPU Kernel：是两个不同的计算设备，拥有各自的计算资源和内存，CPU决定做什么，GPU负责执行计算，Kernel是一个在GPU上执行的函数</span>

- CPU（Host）：程序控制，任务调度，Kernel Launch
- GPU（Device）：大规模并行计算
- CPU DRAM：存储CPU侧数据
- GPU HBM：存储模型权重，KV Cache，Tensor等

![CPU host launches kernels on the GPU device and exchanges data with it](./images/gpu-architecture-cpu-gpu.png)

#### 重要优化概念

1. <strong class="red">Asynchronous Kernel Launch：</strong>
   - CPU启动Kernel后，可以继续执行其他任务，而不需要立即等待GPU完成计算
2. <strong class="red">Data Residency：</strong>
   - 中间计算结果应尽可能保留在 GPU 内存中，避免反复传回 CPU

### GPU Execution Hierarchy

GPU将一次Kernel的并行任务组织成多个层级

- Grid：一次Kernel Launch中的所有Blocks
- Block：一组可以进行协作和同步的Threads
- Warp：<strong class="red">Nvidia GPU中由32个Threads组成的调度单位</strong>
- Thread：最小的逻辑执行单位

<strong class="red">层级关系：Grid → Block → Warp → Thread</strong>

![A grid of four blocks, each holding two warps of 32 threads](./images/gpu-architecture-grid.png)

### Streaming Multiprocessor（SM）

<strong class="red">SM是真正执行这些任务的硬件</strong>

- Warp Scheduler：调度准备好执行的Warps
- CUDA Cores：通用算术运算
- Tensor Cores：加速矩阵乘加运算
- Load/Store Unit：执行数据读取和写入
- Registers：保存Thread的局部变量
- Shared Memory：支持Block内的数据共享

![Inside a streaming multiprocessor: warp scheduler, CUDA cores, tensor cores, load/store units, registers and shared memory](./images/gpu-architecture-sm.png)

#### Mapping Blocks to SMs

一个GPU包含多个SM，而Grid中的Blocks会被分配到这些SM上，比如：Block0和Block1被分配为SM0，Block2和Block3被分配为SM1

- <strong class="blue">一个Block只在一个SM上执行</strong>
- <strong class="blue">一个SM可以同时驻留多个Blocks</strong>
- <strong class="blue">一个Grid可以拥有远多于SM数量的Blocks</strong>

#### Resource Constraints & Occupancy

SM无法无限容纳Blocks，每个Block都会消耗硬件资源

<strong class="red">Occupancy：衡量SM上驻留的活跃Warps数量比例</strong>

$$
\text{Occupancy}=
\frac{\text{Active Warps per SM}}
{\text{Maximum Warps per SM}}
$$

### Warp & SIMT Execution

GPU采用SIMT（Single Instruction Multiple Threads）执行模型：

<strong class="blue">同一个Warp中的Threads通常执行相同的指令，但是处理不同的数据，并拥有各自的Register</strong>

#### Warp Divergence

GPU通常需要分别执行两个分支，并屏蔽不参与当前分支的Threads，会降低GPU的执行效率

#### Latency Hiding

<strong class="red">通过其他计算任务覆盖等待时间，并没有减少Memory Latency而是减少了GPU因等待产生的空闲时间</strong>

![Warps 1 and 2 compute while warp 0 waits for memory](./images/gpu-architecture-latency-hiding.png)

## GPU Memory Hierarchy

关注如何将数据高效地提供给GPU的计算单元

### Memory Hierarchy

<strong class="blue">GPU的内存采用分层设计，不同层级具有不同的容量，访问速度和访问范围</strong>

Shared Memory由程序显式管理，而Cache通常由硬件自动管理

<span class="red">CUDA中的Local Memory虽然是Thread Private，但是其物理存储位置位于设备内存，并不等同于高速Registers</span>

| Memory | 访问范围 | 用途 |
| --- | --- | --- |
| Registers | Thread Private | 局部变量，中间计算结果 |
| Shared Memory | Block | 线程之间的数据共享与复用 |
| L1 Cache | SM | 缓存频繁访问的数据 |
| L2 Cache | GPU | 跨SM的数据缓存 |
| Global Memory / HBM | GPU | 模型权重，KV Cache，Tensors |

![GPU memory hierarchy from fast, small registers to slow, large HBM](./images/gpu-architecture-memory-hierarchy.png)

### Data Movement & Data Reuse

GPU性能不仅取决于<strong class="red">计算速度</strong>，也取决于<strong class="red">数据搬运速度</strong>

- Without Data Reuse
  - (D = (A + B) x C)

  <strong class="blue">中间结果T被写回Global Memory，下一次计算需要将它读取出来</strong>

![Without reuse, the intermediate tensor T is written to HBM and read back](./images/gpu-architecture-no-reuse.png)

- With Data Reuse
  - (D = (A + B) x C)

  <strong class="blue">将中间结果保留在Registers中，用于下一步的计算，从而避免不必要的HBM读写</strong>

  两种计算方法的计算量完全相同，但是第二种方法的搬运数据量更少

![With reuse, the intermediate result stays in registers](./images/gpu-architecture-reuse.png)

### Compute-bound vs. Memory-bound

Arithmetic Intensity（算术强度）：<span class="red">每搬运一个Byte的数据，能执行多少次浮点运算</span>

$$
AI=\frac{\text{FLOPs}}{\text{Bytes transferred}}
$$

GPU性能的理论上界可以表示为：

$$
P\leq\min(P_{\text{peak}},BW\times AI)
$$

- $P_{\text{peak}}$：GPU 峰值计算性能
- $BW$：Memory Bandwidth
- $AI$：Arithmetic Intensity

![Roofline model: performance rises with arithmetic intensity until it reaches peak FLOPS](./images/gpu-architecture-roofline.png)

| Bottleneck | 原因 | 优化方向 |
| --- | --- | --- |
| Memory-bound | 数据搬运速度限制性能 | 减少内存访问，提高数据复用 |
| Compute-bound | 计算能力限制性能 | Tensor Cores，计算并行化 |

联系LLM Inference：

<strong class="red">Prefill：大规模矩阵乘法，倾向于Compute-bound</strong>

<strong class="red">Decode：小batch下需要反复读取模型权重和KV Cache，倾向于Memory-bound</strong>

## FlashAttention & Tiling

通过改变Attention的计算方式，减少HBM与片上内存之间的数据传输

### Naive Attention

传统实现可以分为三个独立的kernels：

$$
\begin{aligned}
S&=\frac{QK^T}{\sqrt{d}}\\
P&=\text{Softmax}(S)\\
O&=PV
\end{aligned}
$$

这里的问题在于，每个kernel执行结束之后，中间矩阵S和P都需要写回global memory，再由下一个kernel读取

### Tiling

由于Shared Memory和Registers容量有限，我们无法一次性将大型矩阵全部加载到片上内存

<strong class="red">Tiling：将大矩阵划分成多个小矩阵，每次加载一个Tile到高速片上内存，完成计算并尽可能复用数据，然后处理下一个Tile</strong>

![A tile of a large matrix in HBM is loaded into on-chip memory](./images/gpu-architecture-tiling.png)

### Flash Attention

将Q，K，V划分为多个Tiles，通过分块计算避免在HBM中存储完整的S和P矩阵

<strong class="blue">由于Softmax依赖所有scores而不是某个Tile内的scores，FlashAttention的解决方案是保留每个Tile的权重总和与局部输出</strong>

![FlashAttention processes Q, K and V tile by tile in shared memory](./images/gpu-architecture-flash-attention.png)

## Kernel Fusion & Megakernel

如何减少不同Operators之间的数据搬运与执行等待？

### Kernel Fusion（将多个GPU Kernels合并成一个Kernel）

![Two separate kernels compared with one fused kernel](./images/gpu-architecture-kernel-fusion.png)

<strong class="red">优势：减少Kernel Launch Overhead和Memory Traffic</strong>

### Megakernel

将更多操作整合到一个大型，持续运行的Kernel中，并在GPU内部进行任务调度

<strong class="red">Megakernel可以在所需数据准备完成之后，直接启动对应的下游任务</strong>

![Traditional kernels idle at the kernel boundary; a megakernel does not](./images/gpu-architecture-megakernel.png)
