---
title: "Agent Foundations"
summary: "Chain and tree of thought, the ReAct loop, agent memory, tool use, and MCP."
course: "CSE291A: Systems for LLMs and AI Agents"
order: 4
---

## LLM Agents

![An LLM agent with tools, memory, planning and action](./images/agent-foundations-agent-overview.png)

<small>

Lilian Weng, [LLM Powered Autonomous Agents](https://lilianweng.github.io/posts/2023-06-23-agent/)

</small>

### Task Decomposition

#### Chain of Thought

<strong>核心思想：让 LLM 将复杂问题拆解为多个简单的推理步骤，而不是直接生成最终答案</strong>

1. Task Decomposition: 将复杂问题分解，降低每一步的推理难度
2. Test-time Computation: 允许模型在推理阶段使用更多计算资源来处理复杂任务，而不是立即输出答案

#### Tree of Thought

<strong>核心思想：CoT 只沿一条推理路径前进，而 ToT 会探索多条可能的推理路径，并通过评估和搜索选择更好的方案</strong>

1. Thought Generation：每一步生成一个候选思路
2. Thought Evaluation：通过模型评估或 Majority Vote判断候选思路的质量
3. Search：通过BFS（保留最好的几个候选项继续推理），DFS（优先深入推理）探索推理树

缺点也很明显：

1. 消耗Token变多
2. 推理延迟变高
3. 评估器可能会出现判断错误

![Input-output prompting, chain of thought, self-consistency and tree of thoughts](./images/agent-foundations-tree-of-thoughts.png)

<small>

Yao et al., [Tree of Thoughts](https://arxiv.org/abs/2305.10601), 2023

</small>

#### Self-Reflection: ReACT

<strong>核心思想：让 LLM 不仅能够推理（Reasoning），还能调用工具执行操作（Acting），并根据环境反馈（Observation）决定下一步</strong>

<span class="red">ReACT引入了和外界环境的交互，核心就是一个循环</span>

<strong>ReACT很重要因为它能够</strong>：

1. 动态决策：根据当前状态决定调用什么工具
2. 利用反馈：通过 Observation 更新后续推理
3. 修正执行路径：当工具结果不符合预期时，尝试新的操作

![Thought, action and observation, repeated many times](./images/agent-foundations-react-loop.png)

<strong class="red">ReAct Agent Loop (Pseudocode)</strong>

```py
def run_agent(query, llm, tools, max_steps=10):

    # 1. Initialize conversation history
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": query}
    ]

    # 2. Agent execution loop
    for step in range(max_steps):

        # Reasoning: LLM decides next action
        response = llm.generate(messages, tools=tools.schemas)

        # Save model response (including tool calls)
        messages.append(response)

        # 3. Termination: return final answer
        if response.type == "final":
            return response.answer

        # 4. Action: execute requested tools
        for call in response.tool_calls:

            tool_name = call.name
            tool_args = call.arguments

            try:
                # Validate tool and arguments
                validate(tool_name, tool_args, tools)

                # Execute tool
                observation = tools[tool_name](**tool_args)

            except Exception as e:
                observation = {"error": str(e)}

            # 5. Observation: update conversation history
            messages.append({
                "role": "tool",
                "tool_call_id": call.id,
                "content": observation
            })

        # Loop: updated history goes back to LLM

    return {"error": "Max steps exceeded"}
```

#### LLM Agent Memory

LLM本质是无状态的，每一次模型调用，只能使用当前输入的上下文以及模型参数中已有的知识

<strong class="red">第一种分类：</strong>

这里主要关注Memory如何表示，存储和被访问

1. Sensory Memory：对原始输入学习Embedding Representation
2. Short-term memory：当前Context Window中的信息
3. Long-term memory：External Vector Store + Retrieval储存在外部，能够跨任务检索的信息

![Types of memory: sensory, short-term and long-term](./images/agent-foundations-memory-types.png)

<small>

Lilian Weng, [LLM Powered Autonomous Agents](https://lilianweng.github.io/posts/2023-06-23-agent/)

</small>

<strong class="red">第二种分类：</strong>

这里主要关注Memory保存了什么信息

1. Semantic：保存事实性知识
2. Episodic：保存过去发生的事件
3. Procedural：保存如何执行某一项任务的技能或流程（可以通过定义Skill或者finetune来实现）

#### Tool Use （LLM Agent如何使用工具）

普通LLM主要依赖模型参数中的知识和当前输入的context但是存在一些局限性：

1. 无法仅凭模型参数获取实时信息
2. 无法直接访问私有数据库或者本地文件
3. 无法独立执行代码，操作浏览器以及调用外部服务

<strong class="red">LLM本身不执行工具，而是生成Tool Call，由agent runtime负责执行</strong>

![The tools branch of the agent diagram](./images/agent-foundations-agent-tools.png)

<small>

Lilian Weng, [LLM Powered Autonomous Agents](https://lilianweng.github.io/posts/2023-06-23-agent/)

</small>

<strong>MCP （Model Context Protocol）</strong>

<strong class="red">MCP是一种标准化的通信协议。规定AI应用如何发现，访问和调用外部工具与数据源。把原本各自实现的集成接口，变成统一的协议</strong>

1. <strong>MCP Host</strong>：通常负责模型调用、上下文构造、用户交互、工具权限控制及 Agent 执行流程
2. <strong>MCP Client</strong>：Host 内部负责与 MCP Server 通信的组件，通常一个Host会为每个MCP Server创建对应的Client实例
3. <strong>MCP Server</strong>：向外提供工具或数据能力的程序
