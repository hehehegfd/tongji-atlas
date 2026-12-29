# 同济校园地图 · Tongji Atlas

作者　**[hehehegfd](https://github.com/hehehegfd)**　·　更新于 2026-12-29 20:13（北京时间）

**[打开互动地图](https://hehehegfd.github.io/tongji-atlas/)**　·　[免脚本楼宇名录](https://hehehegfd.github.io/tongji-atlas/directory.html)　·　[按院系查找](https://hehehegfd.github.io/tongji-atlas/schools.html)　·　[办事与餐饮](https://hehehegfd.github.io/tongji-atlas/services.html)

查一间会议室、找一位老师的公开办公室，或了解某个实验平台有什么仪器。可按楼宇、楼层、门牌、姓名、课题组和设备名称检索。个人整理，非同济大学官方产品。

[![四平路校区互动地图预览，点击打开地图](media/siping.png)](https://hehehegfd.github.io/tongji-atlas/)

四平路校区预览。地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) · [地理数据](https://hehehegfd.github.io/tongji-atlas/data/)

| 快速进入 | 直达链接 |
| --- | --- |
| 校区 | [四平路](https://hehehegfd.github.io/tongji-atlas/#site/sp) · [嘉定](https://hehehegfd.github.io/tongji-atlas/#site/jd) · [沪西](https://hehehegfd.github.io/tongji-atlas/#site/hx) · [沪北](https://hehehegfd.github.io/tongji-atlas/#site/hb) |
| 研究基地 | [临港](https://hehehegfd.github.io/tongji-atlas/#site/lg) · [张江](https://hehehegfd.github.io/tongji-atlas/#site/zj) |
| 土木工程 | [土木大楼 A 楼二层](https://hehehegfd.github.io/tongji-atlas/#civil/A2) · [岩土楼](https://hehehegfd.github.io/tongji-atlas/#yan) · [桥梁馆](https://hehehegfd.github.io/tongji-atlas/#bridge) · [岩土工程实验中心](https://hehehegfd.github.io/tongji-atlas/#geo) |
| 生命、化学与海洋 | [主区医学楼](https://hehehegfd.github.io/tongji-atlas/#life) · [东区 A 楼](https://hehehegfd.github.io/tongji-atlas/#sipingA) · [化学馆](https://hehehegfd.github.io/tongji-atlas/#chem) · [海洋楼](https://hehehegfd.github.io/tongji-atlas/#ocean) |

**微信分享**　请转发 [https://hehehegfd.github.io/tongji-atlas/](https://hehehegfd.github.io/tongji-atlas/)。如果网页无法运行脚本，可用 [免脚本版](https://hehehegfd.github.io/tongji-atlas/directory.html) 打开校区分区图和房间表。

## 从哪里开始

- 在地图中输入 `土木大楼 A218`、`岩土楼`、`桥梁馆209`、`医学楼503` 或 `东区A楼`。搜索支持姓名、拼音及拼音首字母。点楼层可以看同层资料，点条目可查出处。
- 点「院系」查看院部入口、公共联络电话和办公、教学、科研地点。一个院部可能跨多个校区，一栋楼也可能由不同单位共用。
- 在「查教师」里按姓名或单位筛选。若只有院系名录，不在地图上推定个人房间。查看团队时，可以继续查有依据的成员地址。
- 试试 `核磁共振`、`临港岩芯扫描`、`食堂`、`图书馆`。仪器有时只注明平台或联络单位，有的场地只见于往期通知，点击详情核对。
- 不运行 JavaScript 时，打开 `directory.html`。先选校区，再按编号地图、楼名、楼层浏览，也可以直接打开院系、教职工或服务名录，使用浏览器的页面查找。

## 范围与局限

本版整理于 2026 年 12 月 29 日。覆盖四平路、嘉定、沪西、沪北四校区与临港、张江两个基地，按[校方院部设置](https://www.tongji.edu.cn/zzjg.htm#zzjg2)整理 48 个院部入口。索引还包含食堂、校门、场馆和办事地点。

393 个可选标记中，269 个有进一步的地点资料。另列 16 个缺少可靠坐标的文字地址。2,574 条楼内和服务记录包括 824 条与楼宇或文字地址关联的教职工资料、85 条团队、329 条设备或平台资料。另有 2,605 条人员名录或地址线索。这些数字按记录统计，人员、仪器可能重复。未列出的楼层、房间或设备不代表实际不存在。

同一用途出现不同地址时，优先采用生效较晚的官方通知。没有可比日期时，教师办公室看本人主页，办事地点看具体业务页。同页并列的多个校区和实验室按用途区分。地图的更新时间只表示这一版的整理时间。

楼层取自公开说明或按门牌归类。办公地址、通信地址、活动场地和院级联络点的用途不同。到访前请查看来源或致电相应部门。不要依据此图推断个人在场情况，也不要将示意图用于应急指引、精密定位或室内通行。

四平路、嘉定、沪西有较丰富的 OSM 道路和建筑。沪北及临港的楼宇以校图相对位置示意。张江只用校图示意，门牌资料有出入。精度提示、数据版本、对照来源详见 [第三方资料说明](THIRD_PARTY_NOTICES.md)。

## 本机使用

下载项目后解压，进入含 `docs` 的目录。地图无需在线瓦片、外部脚本或 API 密钥。可直接用现代浏览器打开 `docs/index.html`，也可执行下面的命令在本机预览。

```powershell
python -m http.server 8080 --bind 127.0.0.1 --directory docs
```

在浏览器打开 [本机地图](http://127.0.0.1:8080/) 或 [免脚本名录](http://127.0.0.1:8080/directory.html)。用 `Ctrl+C` 结束本机服务。资料来源、院系官网和外部地图链接需要网络。

## 在微信里分享

在聊天里直接发送 `.html` 文件，预览器可能不执行网页脚本。请分享发布完成后的 **HTTPS 网页地址**，并保留同一网址下的 `directory.html` 作为备用入口。若网页访问不稳定，可把查阅用 PDF 作为附件发送。用微信内置浏览器测试时，请分别检查桌面端、Android 和 iOS。不同网络对站点的可达性可能不同。

### 在自己的仓库中部署 GitHub Pages

1. 复制本项目时，将根目录内容放入仓库，更新 README 中的站点地址，保留 `docs/.nojekyll`、`docs/data`、`docs/assets`、`docs/maps`、`docs/read`。不要把个人补充、备份、原始校图及私人文件放进仓库。
2. 在仓库的 **Settings → Pages** 选择 **Deploy from a branch**，选择装有本项目的分支（例如 `main`）和 `/docs`，保存。
3. 待 Pages 显示站点地址，访问该 HTTPS 地址并检查地图、院系、楼层跳转和 `directory.html`。Pages 支持时启用 **Enforce HTTPS**。以仓库显示的地址为准。
4. 分享网站地址。可在地址后加 `#civil/A2`、`#life`、`#sipingA` 或 `#site/jd` 打开指定地点。条目序号可能随数据更新而变化，长期分享优先使用楼宇或楼层链接。

参考 GitHub 的[发布源设置](https://docs.github.com/zh/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)和 [HTTPS 说明](https://docs.github.com/zh/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)。

## 维护和使用边界

收藏与个人补充仅保存在当前浏览器，浏览器限制存储时仅保留到刷新前。请在更换设备、地址或清理缓存前使用「备份与导入」。站点没有后端、用户账号或统计脚本，外部网站和静态站点托管方各有自己的访问日志规则。

请以院系、实验平台或学校近期发布的公开信息纠错。避免提交私人号码、邮箱、宿舍个人房间、非公开名册、通行权限或个人行程。更新步骤见 [MAINTAINING.md](MAINTAINING.md)。第三方开放地理数据和 MIT 许可文本见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
