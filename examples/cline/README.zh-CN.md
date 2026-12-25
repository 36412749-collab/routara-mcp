# Cline 能看见 5 个工具，怎样确认 Routara 的 Key 也能用？

[English](README.md) · [Cline 安装配置](../../llms-install.md) · [创建 Key 与查看模型](https://routara.ai/mcp?client=cline&lang=zh-CN&utm_source=github&utm_medium=tutorial&utm_campaign=cline_setup)

假设你想给一段运费计算代码找边界错误。先做两次检查。第一次把数据留在本机，确认 MCP 工具收到了正确的参数。第二次只查询模型列表，确认 Key 在发起请求的进程中有效。最后再决定要不要付费调用模型。安装这些工具不会改变 Cline 自己使用的主模型。

## 第一步，用本地数据复现列表截断

准备 Node.js 22 或更高版本、npm 和 Git。在空目录中运行下面四行命令。

```sh
git clone --depth 1 https://github.com/36412749-collab/routara-mcp.git
cd routara-mcp/examples/cline
npm ci --ignore-scripts
node check.mjs
```

下载代码和安装依赖需要联网。最后一条命令只访问本机的临时 HTTP 服务，使用测试 Key，即使环境中已有真实 Key 也不会带入测试。正常输出如下。

```text
tools/list: 5 tools
fixture: count=200 truncated=true
fixture: 201 in, 200 out. Chat payload OK (loopback only).
```

测试提供了从 `fixture-0` 到 `fixture-200` 的 201 个 ID。npm 发布版 `routara-mcp@1.0.2` 只返回前 200 个，列表最后一个是 `fixture-199`。测试还会检查聊天请求中的模型、消息和输出限制。聊天回复由本机写死，不能据此判断上游模型的可用性。

## 第二步，连接 Cline

如果使用 Cline CLI，在你准备使用的配置环境下执行一次安装命令。

```sh
cline mcp install routara --yes --json -- npx -y routara-mcp@1.0.2
```

如果使用编辑器扩展，在 MCP Servers 的配置入口打开设置，把下面的 `routara` 节点合并到已有的 `mcpServers` 下。保留其他服务器，不要覆盖整个文件。只想看工具列表时可以删去 `env` 一行。扩展配置和 CLI 3.0.77 自动生成的 `transport` 结构有区别，选择对应方式即可。

```json
{
  "mcpServers": {
    "routara": {
      "command": "npx",
      "args": ["-y", "routara-mcp@1.0.2"],
      "env": { "ROUTARA_API_KEY": "YOUR_LOCAL_KEY" },
      "autoApprove": []
    }
  }
}
```

重新连接后，检查是否出现 `routara_list_models`、`routara_chat`、`routara_generate_image`、`routara_generate_video`、`routara_get_video_status`。这一步不要求 Key。

## 第三步，验证 Key，按任务选模型

先确认[所在地区可用](https://routara.ai/compliance)。从 [Routara 的 Cline 接入页](https://routara.ai/mcp?client=cline&lang=zh-CN&utm_source=github&utm_medium=tutorial&utm_campaign=cline_setup) 登录，进入 API Keys 新建专用 Key。有额度限制选项时可以先设一个小额度。仅在本机私有设置中替换占位符，或给工具进程配置 `ROUTARA_API_KEY`。请勿把 Key 放进对话、代码仓库、命令行历史或截图。保存后重新连接。

在 Cline 中输入下面这句话，并在批准工具调用前核对名称。

> 只调用一次 routara_list_models，参数用空对象 {}。只告诉我 count 和 truncated，不调用聊天、图片或视频生成工具。

Cline 自己处理指令时可能产生主模型费用。要单独测试 MCP，在当前终端通过安全方式配置好环境变量后，运行 `node check.mjs --live-list`。这条命令只会通过工具发送一次 `GET /v1/models`，不会发起生成。终端验证成功后，如果编辑器仍报错，先核对两个进程是否拿到了同一个环境变量。

如果 `truncated=true`，从[模型目录](https://routara.ai/catalog?client=cline&lang=zh-CN&utm_source=github&utm_medium=tutorial&utm_campaign=cline_setup)查找支持文本任务的模型，复制准确的 ID。也可以按[英文版的 Node 示例](README.md#3-check-the-key-and-find-a-usable-id)筛选接口返回的 ID。这个版本的列表工具没有翻页参数。

## 第四步，用一个可以手算的例子检查回答

这一步可选，会消耗额度。核对模型权限和[当前价格](https://routara.ai/pricing?client=cline&lang=zh-CN&utm_source=github&utm_medium=tutorial&utm_campaign=cline_setup)后，把下例的占位符换成你选的文本模型 ID，让 Cline 只调用一次 `routara_chat`。`max_tokens` 只限制输出长度。

```json
{
  "model": "在这里填入文本模型ID",
  "message": "订单满 50 元免邮。当前实现是 total => total > 50。请分别列出 49.99、50、50.01 元时的预期结果和实际结果，再给出修正后的判断条件。",
  "max_tokens": 128
}
```

| 金额 | 预期免邮 | 原代码免邮 |
| ---: | :---: | :---: |
| 49.99 元 | 否 | 否 |
| 50.00 元 | 是 | 否 |
| 50.01 元 | 是 | 是 |

只有刚好 50 元能暴露问题，正确条件为 `total => total >= 50`。检查返回内容是否为空、有没有找对边界。请求超时、返回 5xx 或空内容时，先核对用量和请求状态，再考虑是否重试。

## 哪一步出了问题

| 现象 | 先查什么 |
| --- | --- |
| 一个工具都没有 | 在 Cline 启动进程的环境里检查 `node --version` 和 `npx --version`，再看 MCP 启动日志。 |
| 看得见工具，查询返回 401 | 核对 Key 是否有效、是否传给正确的进程。不要把 Key 贴到问题反馈里。 |
| 返回 403 且带有 `jurisdiction_blocked` | 当前地区不可用，停止调用。 |
| 只看到了 200 个模型 | 先读 `truncated`，再核对接口原始列表、模型类型和账号权限。 |
| 返回 429、5xx 或空内容 | 记下时间、模型 ID、状态码和请求 ID，先核对额度、上游状态和用量。 |

2026 年 12 月 25 日在 Windows、Node.js 24.18 下验证。Cline CLI 3.0.77 完成安装，Cline Core 0.2.3 识别到 5 个工具。真实 Key 查询得到 `count=200` 和 `truncated=true`。本地脚本的模拟测试和真实列表查询都通过。免邮题的答案是人工可核对的预期结果。
