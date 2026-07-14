# Grok TUI Bridge 模板

Grok TUI 的 bridge 必须在用户电脑上生成，因为 `Source of truth` 必须填写该电脑上的绝对路径。不要把本文件直接改名为 `SKILL.md` 使用。

分别为 `lrs`、`lrs-zhenduan`、`lrs-youxianji`、`lrs-jihua` 和 `lrs-fupan` 创建：

```text
~/.grok/skills/<skill-name>/SKILL.md
```

将下面模板中的 `<skill-name>`、`<description>` 和 `<absolute-source-path>` 替换为真实值。路径统一使用正斜杠。

```markdown
---
name: <skill-name>
user_invocable: true
description: |
  <description>。在 Grok TUI 中可通过 /<skill-name> 触发；触发后必须先读取项目真源 SKILL.md。
---
# <skill-name>

## Grok Bridge

- Source of truth: <absolute-source-path>/SKILL.md
- Read the source-of-truth file before executing this skill.
- Follow the source file's workflow, constraints, examples, and output format.
- Treat this file as a thin Grok bridge only; do not maintain long-form logic here.

## 使用说明

1. 在 Grok TUI 中输入 `/<skill-name>` 触发。
2. Grok 必须先读取真源，再执行任务。
3. 更新时只修改 GitHub 仓库中的真源。
```

生成后必须检查：

- 存在 `user_invocable: true`。
- `description` 包含 Grok TUI 和斜杠触发词。
- `Source of truth` 是存在的绝对路径。
- bridge 中没有复制完整业务逻辑。
