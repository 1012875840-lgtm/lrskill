# 真源与多端维护规则

## 唯一真源

`skills/` 是本仓库所有业务方法、工作流和参考资料的唯一真源：

- `skills/lrs/`
- `skills/lrs-zhenduan/`
- `skills/lrs-youxianji/`
- `skills/lrs-jihua/`
- `skills/lrs-fupan/`
- `skills/douyin-imagetext-publisher/`

任何长期内容修改都必须先进入这些目录，再发布新版本。

## 平台入口

- Codex、Claude Code 和 Hermes 直接加载完整 Skill 目录。
- `~/.agents/skills/` 用作豆包 Mac App、Trae Solo 等通用 Agent 的发现入口。
- Grok TUI 使用带 `user_invocable: true` 的薄桥接，并指向本机真源绝对路径。
- `agents/openai.yaml` 只提供 Codex 界面元数据，不是业务逻辑真源。

## 禁止事项

- 不在各宿主目录分别维护多份业务内容。
- 不把绝对本机路径提交进通用 Skill 真源。
- 不让桥接文件复制或改写完整方法论。
- 不声明尚未实际创建和验证的子技能已经可用。

## 发布流程

1. 修改 `skills/` 真源。
2. 更新 `CHANGELOG.md` 和插件版本。
3. 校验全部可用 Skill、共享经营档案模板、Claude 插件清单和 marketplace。
4. 提交并推送 GitHub。
5. 创建对应版本标签和 Release。
6. 各宿主重新拉取真源或刷新桥接。
