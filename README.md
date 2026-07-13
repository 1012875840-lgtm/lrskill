# lrskill

李然电商操盘工具箱，面向国内电商老板、操盘手和运营负责人。

它不是一套可以直接照搬的团队配置模板，而是一组用于识别经营问题、梳理优先级并形成行动方案的 Agent Skills。

## 当前包含

| Skill | 中文名称 | 解决的问题 |
| --- | --- | --- |
| `lrs` | 李然电商操盘工具箱 | 判断问题所属环节，并路由到合适的子技能 |
| `lrs-zhenduan` | 电商团队接手诊断 | 用十二步模型诊断团队问题，输出优先级及 7/30/90 天行动计划 |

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

## 安装

### 交给 Codex 安装

将下面这句话发给 Codex：

```text
请从 https://github.com/1012875840-lgtm/lrskill 安装 skills/lrs 和 skills/lrs-zhenduan。
```

### 使用 Codex Skill Installer

```powershell
python "$env:USERPROFILE\.codex\skills\.system\skill-installer\scripts\install-skill-from-github.py" --repo 1012875840-lgtm/lrskill --path skills/lrs skills/lrs-zhenduan
```

安装完成后，重新启动 Codex 以加载 Skill。

## 使用示例

```text
使用 lrs 帮我判断这个电商团队的问题应该先从哪里入手。
```

```text
使用 lrs-zhenduan，帮我诊断一个刚接手的 10 人电商团队，并制定 7/30/90 天行动计划。
```

也可以直接描述问题：

```text
我刚接手一个电商团队，老板想同时做抖音、小红书和天猫，但预算有限、岗位混乱，我应该先做什么？
```

## 方法原则

- 先诊断，再制定团队配置、预算、绩效和增长方案。
- 不照搬其他公司的组织架构和打法。
- 区分已确认事实、初步判断和待补充信息。
- 优先处理现金流、交易交付和跨岗位阻断问题。
- AI 用于解决重复性工作，不替代岗位、流程和管理。

## 仓库结构

```text
skills/
├── lrs/
│   ├── SKILL.md
│   ├── agents/openai.yaml
│   └── references/
└── lrs-zhenduan/
    ├── SKILL.md
    ├── agents/openai.yaml
    └── references/
```

## 更新计划

后续将根据实际使用持续增加预算、团队、增长、AI 提效和复盘等子技能。只有完成并通过校验的子技能，才会加入主入口。

## 版权说明

Copyright © 2026 李然。

仓库当前公开用于查看、安装和体验。未经明确授权，不代表允许将其中的知识内容整体转载、改编后销售或重新包装发布。正式开源许可证将在后续版本中补充。
