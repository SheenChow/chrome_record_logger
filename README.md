# Baidu Input Logger (Chrome Extension + FastAPI Backend)

这是一个 Chrome 插件 + FastAPI 后端的完整系统，用于监听百度页面的用户行为并记录数据。

## 功能特性

插件支持以下4种类型的行为记录：

1. **BAIDU_INPUT** - 输入框输入记录
2. **BAIDU_TEXTAREA** - Textarea 输入记录
3. **BAIDU_HOVER_LINK** - 链接 Hover 记录（停留3秒以上）
4. **BAIDU_REVERSE_SELECTION** - 反选内容记录

## 项目结构

```
chrome_record_logger/
├── manifest.json          # Chrome 插件配置（Manifest V3）
├── background.js          # 后台 Service Worker，处理消息并发送到后端
├── content.js             # 内容脚本，在百度页面监听用户行为
├── content.css            # 样式文件
├── README.md              # 本文档
└── backend/               # FastAPI 后端服务
    ├── main.py            # FastAPI 主程序
    └── requirements.txt   # Python 依赖
```

## 快速开始

### 1. 启动后端服务

#### 环境要求
- Python 3.8+
- pip

#### 安装依赖

```bash
cd backend
pip install -r requirements.txt
```

#### 启动服务

```bash
cd backend
python main.py
```

或者使用 uvicorn 命令：

```bash
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

服务启动后，访问以下地址验证：
- 主页: http://localhost:8000/
- 健康检查: http://localhost:8000/health
- API 文档: http://localhost:8000/docs

#### 后端输出示例

当插件发送数据到后端时，后端控制台会显示格式化的输出：

```
================================================================================
[2026-05-01 14:30:00] 收到新数据 - 类型: BAIDU_INPUT
================================================================================

原始数据:
  type: BAIDU_INPUT
  value: 测试关键词
  timestamp: 2026-05-01T06:30:00.000Z
  url: https://www.baidu.com/

格式化输出:
  [输入框] 用户输入: '测试关键词'

  页面URL: https://www.baidu.com/
  时间戳: 2026-05-01T06:30:00.000Z

--------------------------------------------------------------------------------
```

### 2. 安装 Chrome 插件

1. 打开 Chrome 浏览器，访问 `chrome://extensions/`
2. 开启右上角的**开发者模式**
3. 点击**加载已解压的扩展程序**
4. 选择当前项目目录（`chrome_record_logger`）
5. 插件加载成功后，会显示在扩展列表中

### 3. 测试插件

1. 打开百度页面: https://www.baidu.com
2. 打开开发者工具（F12），切换到 **Console** 标签
3. 进行以下操作测试：

   - **输入框测试**: 在百度搜索框中输入文字
   - **Hover 链接测试**: 将鼠标停留在任何链接上超过3秒
   - **反选测试**: 从右向左选择页面上的文字（反选）

4. 观察控制台输出和后端服务的输出

## API 接口

### POST /api/log

接收插件记录的数据。

**请求体格式:**

```json
{
  "type": "BAIDU_INPUT",
  "value": "搜索关键词",
  "timestamp": "2026-05-01T06:30:00.000Z",
  "url": "https://www.baidu.com/",
  "hoverDuration": 3000,
  "startX": 100.0,
  "startY": 200.0,
  "width": 200.0,
  "height": 20.0
}
```

**字段说明:**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| type | string | 是 | 数据类型，见下方类型说明 |
| value | string | 是 | 记录的值（输入内容、链接文本、选中文本等） |
| timestamp | string | 是 | ISO 格式的时间戳 |
| url | string | 否 | 页面 URL |
| hoverDuration | int | 否 | Hover 停留时间（毫秒），仅 HOVER_LINK 类型 |
| startX, startY | float | 否 | 选择区域起始坐标，仅 REVERSE_SELECTION 类型 |
| width, height | float | 否 | 选择区域尺寸，仅 REVERSE_SELECTION 类型 |

**数据类型说明:**

| 类型 | 触发条件 | 额外字段 |
|------|----------|----------|
| BAIDU_INPUT | 输入框内容变化 | url |
| BAIDU_TEXTAREA | Textarea 内容变化 | url |
| BAIDU_HOVER_LINK | 鼠标在链接上停留超过3秒 | url, hoverDuration |
| BAIDU_REVERSE_SELECTION | 从右向左选择文本 | url, startX, startY, width, height |

## 日志查看位置

1. **页面 Console**: 打开百度页面的开发者工具，查看 content 脚本的日志
2. **扩展 Service Worker Console**: 在 `chrome://extensions/` 页面，点击插件的 "Service Worker" 链接，查看 background 脚本的日志
3. **后端控制台**: 运行 FastAPI 服务的终端窗口，查看格式化的输出

## 注意事项

1. **后端服务必须先启动**: 插件会尝试将数据发送到 `http://localhost:8000/api/log`，如果后端未启动，插件会在控制台显示警告，但不会影响正常使用
2. **CORS 配置**: 后端已配置允许所有来源的跨域请求
3. **权限配置**: 插件已配置访问 `localhost:8000` 的权限

## 开发说明

### 修改后端 API 地址

如果需要修改后端 API 地址，编辑 `background.js` 中的 `API_URL` 常量：

```javascript
const API_URL = "http://localhost:8000/api/log";
```

### 添加新的数据类型

1. 在 `content.js` 的 `LOG_TYPES` 中添加新类型
2. 在 `background.js` 的 `VALID_TYPES` 中添加新类型
3. 在 `backend/main.py` 的 `receive_log` 函数中添加对应的格式化处理

## 故障排查

### 插件不工作

1. 确认已开启开发者模式
2. 确认插件已正确加载
3. 刷新百度页面
4. 检查控制台是否有错误信息

### 数据没有发送到后端

1. 确认后端服务已启动（访问 http://localhost:8000/）
2. 检查 Service Worker 控制台是否有网络错误
3. 确认 `manifest.json` 中的 `host_permissions` 包含正确的地址

### 后端看不到输出

1. 确认后端服务正在运行
2. 检查后端终端是否有新的输出
3. 确认插件已成功发送数据（查看 Service Worker 控制台）
