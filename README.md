# lrskill

李然 Agent Skills 工具箱，目前包含电商经营方法论和抖音图文发布自动化。

其中的电商经营部分不是一套可以直接照搬的团队配置模板，而是一组用于识别经营问题、梳理优先级并形成行动方案的 Agent Skills；抖音发布 Skill 则是独立的 Windows 自动化工具。

## 当前包含

| Skill | 中文名称 | 解决的问题 |
| --- | --- | --- |
| `lrs` | 李然电商操盘工具箱 | 判断问题所属环节，并路由到合适的子技能 |
| `lrs-zhenduan` | 电商团队接手诊断 | 支持单项、组合和全面诊断，形成经营事实底稿和问题候选 |
| `lrs-youxianji` | 电商经营问题优先级 | 合并重复症状，形成局部或综合 P0/P1/P2 排序及暂时不做清单 |
| `lrs-jihua` | 7/30/90天经营计划 | 将已确认的综合优先级转成责任到人、可验证的阶段计划 |
| `lrs-fupan` | 电商经营复盘 | 完成周复盘、月复盘和专项复盘，并把结果回填经营档案 |
| `douyin-imagetext-publisher` | 抖音图文发布 | 在 Windows 上校验、预演并安全发布抖音多图图文 |

前五个电商经营 Skill 通过 `经营档案.json` 交接；`douyin-imagetext-publisher` 是独立发布工具，不参与经营档案链路：

```text
lrs-zhenduan → lrs-youxianji → lrs-jihua → lrs-fupan
      诊断            排序            计划          结果回填
```

`经营档案.json` 是 Agent 内部使用的事实真源；给老板、操盘手和运营负责人的诊断、优先级、计划与复盘文件均为自包含 HTML，可直接用浏览器打开、打印或另存PDF。

## 十二步诊断模型

1. 老板经营风格
2. 老板真正目标
3. 预算结构
4. 现金流周期
5. 产品与货品结构
6. 渠道阶段
7. 团队真实能力
8. 组织架构是否匹配
9. 岗位职责是否清晰
10. 流程是否跑通
11. 数据复盘是否存在
12. AI 提效空间

## Agent 兼容性

| Agent | 支持状态 | 入口 |
| --- | --- | --- |
| Codex | 原生支持 | `~/.codex/skills/` |
| Claude Code | 原生支持，已提供插件市场 | `/lrskill:lrs` |
| Hermes Agent | 原生支持 Agent Skills | `~/.hermes/skills/` |
| 豆包 Mac App / Trae Solo | 通过通用 Agents 目录适配 | `~/.agents/skills/` |
| Grok TUI | 需要薄桥接 | `~/.grok/skills/` |

所有平台共用 `skills/` 中的同一套方法论真源。`agents/openai.yaml` 是 Codex 的界面元数据，其他 Agent 可以安全忽略。

## 安装

### 交给 Codex 安装

将下面这句话发给 Codex：

```text
请从 https://github.com/liranlab/lrskill 安装 skills/lrs、skills/lrs-zhenduan、skills/lrs-youxianji、skills/lrs-jihua、skills/lrs-fupan 和 skills/douyin-imagetext-publisher。
```

### 使用 Codex Skill Installer

```powershell
python "$env:USERPROFILE\.codex\skills\.system\skill-installer\scripts\install-skill-from-github.py" --repo liranlab/lrskill --path skills/lrs skills/lrs-zhenduan skills/lrs-youxianji skills/lrs-jihua skills/lrs-fupan skills/douyin-imagetext-publisher
```

安装完成后，重新启动 Codex 以加载 Skill。

### Claude Code

在 Claude Code 中依次执行：

```text
/plugin marketplace add liranlab/lrskill
/plugin install lrskill@lrskill
```

安装后的命令为：

```text
/lrskill:lrs
/lrskill:lrs-zhenduan
/lrskill:lrs-youxianji
/lrskill:lrs-jihua
/lrskill:lrs-fupan
/lrskill:douyin-imagetext-publisher
```

### Hermes Agent

将所需的完整 Skill 目录复制到 Hermes 用户技能目录。抖音发布 Skill 的路径为：

```text
~/.hermes/skills/lrs/
~/.hermes/skills/lrs-zhenduan/
~/.hermes/skills/lrs-youxianji/
~/.hermes/skills/lrs-jihua/
~/.hermes/skills/lrs-fupan/
~/.hermes/skills/douyin-imagetext-publisher/
```

重新开始会话后，可以使用：

```text
/lrs
/lrs-zhenduan
/lrs-youxianji
/lrs-jihua
/lrs-fupan
/douyin-imagetext-publisher
```

### 豆包 Mac App / Trae Solo / 通用 Agents

将所需的完整 Skill 目录复制或链接到：

```text
~/.agents/skills/lrs/
~/.agents/skills/lrs-zhenduan/
~/.agents/skills/lrs-youxianji/
~/.agents/skills/lrs-jihua/
~/.agents/skills/lrs-fupan/
~/.agents/skills/douyin-imagetext-publisher/
```

不同客户端对通用 Agent Skills 的发现能力可能不同。安装后需要分别测试自然语言触发和显式 Skill 名称触发。

### Grok TUI

Grok 使用带 `user_invocable: true` 的薄桥接文件，并要求桥接指向本机真源的绝对路径。不要直接复制一个包含他人绝对路径的桥接。按照 [`adapters/grok/bridge-template.md`](adapters/grok/bridge-template.md) 为需要使用的 Skill 分别生成桥接。

## 使用示例

```text
使用 lrs 帮我判断这个电商团队的问题应该先从哪里入手。
```

```text
使用 lrs-zhenduan，帮我完成十二项电商团队诊断，更新经营档案并导出HTML诊断报告。
```

```text
使用 lrs-youxianji 读取经营档案，合并重复问题并形成综合优先级，等我确认后再写回档案。
```

```text
使用 lrs-jihua，根据已确认的综合优先级生成7/30/90天经营计划，并导出HTML。
```

```text
使用 lrs-fupan，根据计划和本周实际结果完成周复盘，并回填经营档案。
```

也可以直接描述问题：

```text
我刚接手一个电商团队，老板想同时做抖音、小红书和天猫，但预算有限、岗位混乱，我应该先做什么？
```

抖音图文发布示例：

```text
使用 douyin-imagetext-publisher，把这些图片和文案填入抖音创作者中心，先预演不要发布。
```

预演确认无误后，再明确回复“确认发布”。该 Skill 仅支持 Windows，并要求本机安装 Chrome 或 Edge。

## 方法原则

- 先诊断，再制定团队配置、预算、绩效和增长方案。
- 不照搬其他公司的组织架构和打法。
- 区分已确认事实、初步判断和待补充信息。
- 优先处理现金流、交易交付和跨岗位阻断问题。
- 单项或组合诊断只形成局部排序；全局7/30/90天计划必须建立在十二项完整诊断和已确认综合优先级之上。
- AI 用于解决重复性工作，不替代岗位、流程和管理。
- 抖音图文默认只预演；最终发布必须取得用户当次明确确认。

## 仓库结构

```text
lrskill/
├── .claude-plugin/
│   ├── plugin.json
│   └── marketplace.json
├── adapters/
│   └── grok/bridge-template.md
├── skills/
│   ├── lrs/
│   ├── lrs-zhenduan/
│   ├── lrs-youxianji/
│   ├── lrs-jihua/
│   ├── lrs-fupan/
│   └── douyin-imagetext-publisher/
├── SOURCE_OF_TRUTH.md
├── README.md
└── CHANGELOG.md
```

## 维护方式

长期内容只维护在 `skills/`。其他平台的安装目录和桥接文件都只是入口，不应形成另一套独立版本。详细规则见 [`SOURCE_OF_TRUTH.md`](SOURCE_OF_TRUTH.md)。

## 更新计划

后续将根据实际使用持续增加预算、团队、增长、AI 提效和报告等子技能。只有完成并通过校验的子技能，才会加入主入口。

## 版权说明

Copyright © 2026 李然。

仓库当前公开用于查看、安装和体验。未经明确授权，不代表允许将其中的知识内容整体转载、改编后销售或重新包装发布。正式开源许可证将在后续版本中补充。
