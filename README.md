# Unity Transport 2.7.5 源码研读

从 UDP 数据报出发，循序渐进读懂 Unity Transport（`com.unity.transport` v2.7.5）的数据结构、流水线、运行原理、可靠协议实现与扩展接口。

- 在线站点：<https://aqlian.github.io/unity-transport-guide/>
- 基线源码：`com.unity.transport` 2.7.5（Unity 2022.3；依赖 collections 2.2.1 / burst 1.8.24 / mathematics 1.3.2）
- 形态：13 个纯静态 HTML 页面 + 本地 CSS / JS / SVG，无外部脚本、字体或 CDN 依赖。

## 页面结构

| 章节 | 页面 | 内容 |
| --- | --- | --- |
| 00 开始 | `index.html` | 学习地图、站点说明与阅读方法 |
| 01 UDP 基础 | `ch1-udp.html` | UDP 数据报模型、端口与端点、交互实验台 |
| 02 驱动与栈 | `ch2-overview.html` | NetworkDriver / NetworkStack 分层与栈配置查看器 |
| 02 Pipeline | `ch2-pipelines.html` | Stage 链、校验规则、Pipeline 组装器 |
| 03 数据结构 | `ch3-data.html` | ConnectionId / ConnectionToken / 槽位复用实验 |
| 03 内存 | `ch3-queues.html` | PacketsQueue / PacketProcessor 与 64B 对齐内存布局 |
| 03 参数 | `ch3-params.html` | NetworkSettings 与六类内置参数 |
| 04 生命周期 | `ch4-loop.html` | ScheduleUpdate 单帧推演与 Job 链 |
| 04 可靠协议 | `ch4-reliable.html` | ReliableSequenced 滑动窗口、ACK 掩码、重传模拟器 |
| 04 UDP 接口 | `ch4-udp-interface.html` | UDPNetworkInterface 与 Baselib 收发流程 |
| 05 扩展 | `ch5-interfaces.html` | INetworkInterface / INetworkPipelineStage / 自定义 Stage |
| 05 示例 | `ch5-samples.html` | SimpleClientServer / JobifiedClientServer / Ping / CrossPlay 剖析 |
| 附录 | `appendix.html` | 源码地图、术语表、错误码、版本变更、FAQ、综合自测 |

## 交互特性

- 7 个交互实验：UDP 数据报实验台、栈配置查看器、Pipeline 组装器、连接槽位复用、PacketsQueue 内存布局检视器、ReliableSequenced 滑动窗口模拟器、ScheduleUpdate 单帧流程推演。
- 每章随堂小测（自动判分与重做）。
- 侧栏章节搜索过滤（`/` 聚焦、`Esc` 清空）。
- 右侧本页目录 + 滚动高亮（窄屏折叠为移动端 TOC）、阅读进度条、代码语法高亮与复制、章节上/下一页、移动端抽屉导航。

## 本地预览

```powershell
python -m http.server 8765 --bind 127.0.0.1
# 打开 http://127.0.0.1:8765/
```

站点由仓库 `main` 分支根目录通过 GitHub Pages 直接发布，`.nojekyll` 关闭 Jekyll 处理。
