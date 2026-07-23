# 输入格式

使用 UTF-8 JSON 对象：

```json
{
  "imagePaths": [
    "E:\\内容\\01.jpg",
    "E:\\内容\\02.png"
  ],
  "title": "作品标题",
  "description": "作品描述 #话题",
  "music": "配乐名称"
}
```

约束：

- `imagePaths`：必填，1–35 张；仅支持 `.jpg`、`.jpeg`、`.png`、`.webp`，文件必须存在。
- `title`：可选，最多 20 个 Unicode 字符。
- `description`：可选，最多 800 个 Unicode 字符。
- `music`：可选。页面搜索不到时预演/发布会停止，不改选其他音乐。
- 相对图片路径按 JSON 文件所在目录解析；Windows 路径中的反斜杠必须写成 `\\`。

发布前检查：图片顺序、版权与肖像授权、标题正文、话题、配乐、账号是否正确。
