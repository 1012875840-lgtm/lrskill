---
name: douyin-imagetext-publisher
description: 使用 Hermes 在 Windows 上准备、校验、预演并发布抖音创作者中心图文内容。适用于用户要求“发抖音图文”“上传多张图片到抖音”“预览抖音帖子”“登录抖音创作者中心”或检查抖音图文发布环境；接收本地 JPG、JPEG、PNG、WEBP 图片及标题、描述、配乐。默认只预演，最终发布必须得到用户当次明确确认。
---

# 抖音图文发布

使用 `scripts/run.ps1` 驱动可见的 Chrome 或 Edge。账号状态保存在 Hermes 用户数据目录下，不随技能升级被覆盖。

## 固定安全规则

- 默认执行 `preview`，不得把含糊的“处理一下”“准备发布”解释为最终发布。
- 只有用户当次明确说“确认发布”“现在发布”或等价表达，才执行 `publish`。
- 执行 `publish` 时必须传 `-Confirm PUBLISH`；不得绕过此保护。
- 不代替用户扫码、处理验证码或绕过平台风控。
- 不删除浏览器锁或登录档案；登录失效时执行 `login`。
- 不并行运行两个抖音浏览器任务。遇到 `DOUYIN_BROWSER_BUSY` 立即停止并报告。
- 发布后仅在页面明确出现成功状态时报告“发布成功”；否则报告“已提交发布，需人工确认页面结果”。

## 工作流

### 1. 检查环境

```powershell
powershell -ExecutionPolicy Bypass -File "<skill-dir>\scripts\run.ps1" status
```

如果依赖未安装，执行一次：

```powershell
powershell -ExecutionPolicy Bypass -File "<skill-dir>\scripts\run.ps1" setup
```

### 2. 首次登录或登录过期

```powershell
powershell -ExecutionPolicy Bypass -File "<skill-dir>\scripts\run.ps1" login -LoginSeconds 300
```

让用户本人在弹出的浏览器中扫码。脚本会自动检测登录成功并关闭窗口；不得读取、复制或传出浏览器 Cookie。

### 3. 准备输入

按 `references/input-schema.md` 创建 UTF-8 JSON。优先把 JSON 放在用户内容目录，图片路径使用绝对路径。先执行纯校验：

```powershell
powershell -ExecutionPolicy Bypass -File "<skill-dir>\scripts\run.ps1" validate -InputFile "<absolute-json-path>"
```

### 4. 预演

先在后台启动可见浏览器并填写页面，不点击发布：

```powershell
powershell -ExecutionPolicy Bypass -File "<skill-dir>\scripts\run.ps1" preview -InputFile "<absolute-json-path>" -ReviewSeconds 300
```

请用户检查图片顺序、标题、正文、配乐和平台提示。预演窗口到时自动关闭；需要更久时增加 `-ReviewSeconds`。

### 5. 最终发布

再次核对用户当次明确确认后执行：

```powershell
powershell -ExecutionPolicy Bypass -File "<skill-dir>\scripts\run.ps1" publish -InputFile "<absolute-json-path>" -Confirm PUBLISH
```

发布是外部不可逆操作。命令返回后报告脚本输出，并说明是否检测到页面成功状态。

## 故障处理

- 提示未登录或跳转登录页：执行 `login`，让用户扫码。
- 找不到浏览器：让用户安装 Chrome 或 Edge，或给 `-BrowserExecutable` 传绝对路径。
- 页面控件找不到：停止，不自动重复点击发布；保留页面供人工检查。
- 图片不存在或数量/格式不合规：修正 JSON 后重新 `validate`。
- 不安装浏览器扩展，不抓取账号 Cookie，不修改 Hermes 核心代码。
