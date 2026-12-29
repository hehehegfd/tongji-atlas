# 资料来源与许可

## 校园信息

院部名称依据[同济大学组织机构](https://www.tongji.edu.cn/zzjg.htm#zzjg2)。校名、楼名和校区布局对照[校区分布](https://www.tongji.edu.cn/xxgk/xqfb.htm)与[访客入口](https://www.tongji.edu.cn/index/xglj/fk.htm)。部门和房间主要依据校方电话表、院系通讯录、教师个人页、实验平台、校内服务指南及活动通知。按事实摘录整理，具体资料入口在地图卡片和免脚本名录内。校方可能调整名称、地点和开放时段。

网页为个人整理。网站图标为独立绘制的指南针图形，未随本项目发布校方原图、学校标志图像、学校地图 PDF 或院系网站全文。校名仅用于说明资料涉及的学校。学校和原发布者保留各自权利。

## 地理数据

**© [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)**。上海地区原始数据来自 [Geofabrik 上海下载页](https://download.geofabrik.de/asia/china/shanghai.html)，快照截至 2026-12-28 21:21:02 UTC。地理派生数据库按 [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。相关数据与署名随 [地理数据下载页](docs/data/index.html) 一起提供。请在再利用时保留来源、许可和适当的更改说明。

处理包括裁剪和简化道路、水体、建筑及运动场地，按校方平面图匹配名称，选择检索锚点，并对少数共用建筑按校图拆分。地物标识前缀 `n`、`w`、`r` 对应 OSM 节点、路径和关系。建筑轮廓的定位精度与房间资料的准确性分别判断。四平路部分道路按[校方命名说明](https://news.tongji.edu.cn/info/1003/42165.htm)和校园图标注。嘉定的栋梁路、桃李路按校图显示，开放地图另有称呼。

- `docs/data/base-*.geojson` 是四平路、嘉定、沪西、沪北、临港五处的开放底图要素。
- `docs/data/places-*.geojson` 是这五处的地点要素，`streets-*.json` 记录路名和来源标识。示意范围、选中区域和多楼共用轮廓不代表现场实测边界。
- 张江基地按学校图相对位置绘制，未提供实测经纬度。室内楼层名录不含可导航的室内路径。
- `data/maps.json` 和 `docs/maps` 内的图为网页展示版本。在使用 OSM 派生地理信息时，保留上述署名与开放数据入口。校方资料、学校名称、其他来源的办公信息分别遵循其适用条件。

## 相关项目

[YourTJ Pulse](https://github.com/WALKERKILLER/YourTJ-Pulse) 的 [places.json](https://github.com/WALKERKILLER/YourTJ-Pulse/blob/main/data/generated/places.json) 用于核对部分地点名称和开放地物标识。核对版本的 Git blob 标识为 `42f3f524d5a8b38303de715c858407918dcdcd98`。其 152 条开放地点用于检查标识和坐标差异，本图有 78 项关联相同 OSM 标识。两者底图有共同来源，此对照不能代替现场测量或独立测绘。

Copyright (c) 2026 YourTJ Pulse contributors。原 [MIT 许可文本](docs/data/YourTJ-Pulse-LICENSE.txt) 随附。未移植路径规划或前端应用代码。

[同济校园 3D 导航](https://github.com/BillyDu-TJ/Tongji3DMap)、[济事楼 IntelliMap](https://github.com/Charlie-BU/Tongji-Jishi-Building-IntelliMap) 和[嘉定植物地图](https://github.com/fffqh/PlantsMap)仅作功能比较，未复制其代码、图像或室内数据。

## 工具

维护界面时使用 [TypeScript 5.8.3](https://github.com/microsoft/TypeScript/tree/v5.8.3) 处理现代 JavaScript 语法。它是开发依赖，依其自身的 [Apache-2.0 许可](https://github.com/microsoft/TypeScript/blob/v5.8.3/LICENSE.txt) 提供。发布站点仅包含处理完成的界面，无需浏览器下载编译器。

以上声明分别适用于所列素材。仓库原创界面和非地理目录的整体开源许可由项目维护者另行决定。
