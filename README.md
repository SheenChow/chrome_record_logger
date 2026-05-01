# Baidu Input Logger (Chrome Extension)

这是一个最小可用的 Chrome 插件示例，用于监听百度搜索框输入并输出日志。

## 文件说明

- `manifest.json`: 插件配置（Manifest V3）
- `background.js`: 接收 content 脚本消息并打印日志
- `content.js`: 在百度页面监听输入框变化并记录关键词
- `content.css`: 给被监听输入框加一个轻量样式标记

## 本地测试步骤

1. 打开 Chrome，进入 `chrome://extensions/`
2. 开启“开发者模式”
3. 点击“加载已解压的扩展程序”，选择当前目录
4. 打开 `https://www.baidu.com`
5. 在搜索框输入关键词
6. 查看日志：
   - 页面 DevTools Console：可看到 content 脚本日志
   - 扩展 Service Worker 控制台：可看到 background 脚本日志
