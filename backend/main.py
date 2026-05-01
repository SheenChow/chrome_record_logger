from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime
import json

app = FastAPI(
    title="Chrome Record Logger API",
    description="接收Chrome插件记录的数据",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class RecordData(BaseModel):
    type: str
    value: str
    timestamp: str
    url: Optional[str] = None
    hoverDuration: Optional[int] = None
    startX: Optional[float] = None
    startY: Optional[float] = None
    width: Optional[float] = None
    height: Optional[float] = None

@app.post("/api/log")
async def receive_log(data: RecordData, request: Request):
    """
    接收Chrome插件发送的日志数据，并打印到控制台
    """
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    print("\n" + "="*80)
    print(f"[{timestamp}] 收到新数据 - 类型: {data.type}")
    print("="*80)
    
    print(f"\n原始数据:")
    data_dict = data.model_dump()
    for key, value in data_dict.items():
        if value is not None:
            print(f"  {key}: {value}")
    
    print("\n格式化输出:")
    if data.type == "BAIDU_INPUT":
        print(f"  [输入框] 用户输入: '{data.value}'")
    elif data.type == "BAIDU_TEXTAREA":
        print(f"  [Textarea] 用户输入: '{data.value}'")
    elif data.type == "BAIDU_HOVER_LINK":
        print(f"  [Hover链接] 链接文本: '{data.value}'")
        if data.url:
            print(f"  [Hover链接] 链接URL: {data.url}")
        if data.hoverDuration:
            print(f"  [Hover链接] 停留时间: {data.hoverDuration}ms")
    elif data.type == "BAIDU_REVERSE_SELECTION":
        print(f"  [反选内容] 选中文本: '{data.value}'")
        if data.startX is not None and data.startY is not None:
            print(f"  [反选内容] 位置: X={data.startX}, Y={data.startY}")
        if data.width is not None and data.height is not None:
            print(f"  [反选内容] 尺寸: 宽={data.width}, 高={data.height}")
    else:
        print(f"  [未知类型] 值: '{data.value}'")
    
    if data.url:
        print(f"\n  页面URL: {data.url}")
    print(f"  时间戳: {data.timestamp}")
    
    print("\n" + "-"*80)
    
    return {
        "status": "success",
        "message": "数据已接收并打印",
        "received_type": data.type,
        "received_value": data.value
    }

@app.get("/")
async def root():
    return {
        "message": "Chrome Record Logger API is running",
        "endpoints": {
            "POST /api/log": "接收插件记录的数据",
            "GET /": "查看API信息"
        }
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
