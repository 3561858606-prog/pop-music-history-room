# 第 10 讲前端交接

## 接手位置

- 站点工作树 `/Users/x/.codex/worktrees/lecture-10/gh-pages`，分支 `codex/lecture-10`。后端提交 `0a326d0df48dffc035ed0cefca70a9606cb1884d`，基于正式版 `511c85a`，包含此前的手机横屏纸卷修复。
- 素材工作区 `/Users/x/Documents/Codex/2026-11-14/claude-9/work/pop-music-history-media`，分支 `codex/lecture-10-media`，提交 `285e4429e1dac44c2fae1375a77a1316423f7133`。
- [本地第 10 讲预览](http://127.0.0.1:8791/pop-music-history-room/_studio/v8-proto/)。在唱片页选 **A10**，或在目录搜索 `The Message`。
- 两个分支都在本地。预览服务把站点和素材挂在同一端口的 `/pop-music-history-room/` 与 `/pop-music-history-media/`，媒体请求支持 Range。若服务已退出，可从本机重启。

```sh
python3 /tmp/music-room-lecture10/preview.py \
  /Users/x/.codex/worktrees/lecture-10/gh-pages \
  /Users/x/Documents/Codex/2026-11-14/claude-9/work/pop-music-history-media \
  8791
```

## 这次接入的内容

课件共有 13 页。第 10 讲从实际嵌入的 18 段音频和 1 支音乐录像生成 19 道听辨题，ID 为 `t102`–`t120`。每首有封面、波形和三节「当时」故事。练习范围为 **全部 10 讲 119 首**、**只选 A10 19 首**、**A9 + A10 30 首**。全站年份为 **1854–1982**，目录里的「有视频」应为 **11 首**。

| ID | 曲目 | 评分年 | 风格 |
| --- | --- | ---: | --- |
| t102 | Paranoid | 1970 | Hard Rock / Heavy Metal |
| t103 | Highway Star | 1972 | Hard Rock / Heavy Metal |
| t104 | School’s Out | 1972 | Hard Rock / Heavy Metal |
| t105 | Stairway to Heaven | 1973 | Hard Rock / Heavy Metal |
| t106 | Psycho Killer | 1977 | New Wave |
| t107 | Give Up the Funk (Tear the Roof off the Sucker) | 1975 | Funk |
| t108 | I Shot the Sheriff | 1973 | Reggae |
| t109 | The Message | 1982 | Hip Hop |
| t110 | 아씨 | 1970 | Trot |
| t111 | 고향역 | 1972 | Trot |
| t112 | 찻집의 고독 | 1972 | Trot |
| t113 | 님과 함께 | 1972 | Trot |
| t114 | 아침이슬 | 1971 | Korean Folk |
| t115 | 그건 너 | 1973 | Folk Rock |
| t116 | 물 좀 주소 | 1974 | Folk Rock |
| t117 | 미인 | 1974 | Rock |
| t118 | 고래사냥 | 1975 | Folk Rock |
| t119 | 돌아와요 부산항에 | 1976 | Trot Rock |
| t120 | 오동잎 | 1976 | Trot Rock |

`t105` 的课件评分年为 **1973**，唱片发行年为 **1971**。`t120` 的课件评分年为 **1976**，录音发行资料记为 **1975**。这两首的「课件注记」会在揭晓后默认展开。目录、盘面、年份卡和判题都使用 `track.year`。[Led Zeppelin 官方唱片目录](https://discography.ledzeppelin.com/lz4) · [《세월／오동잎》唱片目录](https://www.maniadb.com/album/127248)

`t114` 的音源是金敏基自唱版，梁姬银的同年版本可在故事里对照。`t119` 采用 1976 年重录口径，1972 年早期版本写在课件注记里。`t109` 的歌名、艺人、风格和年份在课件第 9 页，视频在第 10 页。[韩国学中央研究院《아침 이슬》条目](https://encykorea.aks.ac.kr/Article/E0072209) · [KTV《回到釜山港》版本资料](https://m.ktv.go.kr/program/again/view?content_id=712366&program_id=PG2240033D&unit=333) · [美国国会图书馆《The Message》资料](https://www.loc.gov/static/programs/national-recording-preservation-board/documents/TheMessage.pdf)

## 复用的代码与字段

| 用途 | 位置和接口 |
| --- | --- |
| 题库和分讲 | `v3/lecture10.js` 的 `lecture10`、`lecture10Tracks`、`lecture10Styles` 已进入 `v3/catalog.js`。复用 `model.js` 的 `courseFacts()`、`lectures`、`lectureLabel(id)`、`lectureIds(track)` 与现有范围选择器。 |
| 名称和判题 | `track.song`、`artist`、`style`、`year`、`aliases`、`artistAliases` 供现有 `nameHTML`、`styleOf`、`aliasesOf`、`gradeWritten` 使用。 |
| 课件注记和故事 | `reading.js` 的 `courseNoteHTML(track)` 读取 `yearBasis`、`releaseYear`、`versionLabel`、`note`。`trackStoryHTML(track)` 延用懒加载，`stories.js` 含开场、三个章节和来源。故事及课件注记正文沿用中文配提示的现有显示方式。 |
| 盘面与封面 | `model.js` 的 `bands`、`ringOf`、`yearTracks`、`coverOf`、`coverLabel`。封面覆盖及出处在 `js/cover-overrides.js`、`assets/covers/sources.json`。1970 年代带 30 首，1970 年有四张封套，1972 和 1973 年各六张。内侧新增 1980 年代带，只有 `t109`，在 2 号辐。 |
| 音频和波形 | `model.js` 的 `audioSrc(track)` 按现有网速逻辑选档，`audioFallbackSrc(track)` 取原档。每首有 64 kbps 流畅档；原档超过 128 kbps 的四首还有 128 kbps 播放档。从 `assets/waveforms/manifest.json` 读取真实波形。 |
| 视频 | `video.js` 的 `hasVideo(id)`、`videoOf(id)`、`videoFigureHTML(track)`、`mountVideo`。A10 视频只有 `t109`，封面帧按需换播放器。原档 648×480，保留原画和原声数据，另有 360p、240p。现有卡顿重试和同位置切画质逻辑已接上。 |

课件页码、媒体对象 ID、源文件及成品 SHA-256、评分与版本证据在 [lecture10-evidence.json](lecture10-evidence.json)。14 首有可对齐的发行方试听；`t104`、`t110`、`t112`、`t116`、`t117` 沿用课件音源，具体转录或压片仍待独立确认，封面也按证据标注。

## 已验证

- Chromium 的 9 个回归页均通过，共 75 项。WebKit 的 UI 与手写回归页另通过 20 项。覆盖旧轮次存储、填空与订正、音频调度、波形、同年封套、故事和评分年。
- 实际网页走通 A10 的选择题、填空题和手写两种书写位置。填空答对四项后刷新保留核对状态。电脑 Enter 与 iPhone 尺寸 WebKit 的点击都验证了手写先原地揭晓、再次操作才清纸切歌。
- 19 首的四项标准答案及别写、两个年份冲突、旧「全选」偏好扩展到第 10 讲、旧自选范围保留，以及 19 份波形和 45 个媒体文件的哈希与 HTTP 206 已核验。
- 《The Message》在 Chromium 和 iPhone 尺寸 WebKit 均能从 480p 播放、跳到 3:38、切 360p 后同位置续播。Chromium 本地限速 720 kbps、延迟设为 150 ms 时，240p 冷启动约 4.4 秒，跳到 3:38 后约 1.1 秒恢复。这是本地模拟记录。

## 前端验收

1. 用中文、韩文和英文各打开唱片页。确认十讲清单的 A10 标题与 19 首计数，全部选中显示十讲，A9+A10 显示 30 首。手机竖屏和横屏重点看讲名折行与点按区域。
2. 从目录点《The Message》，确认唱片定位 1980 年代带和 2 号辐。点 1970、1972、1973 年的封套组，核对每张封套及关联歌曲。
3. 以 A10 各走一轮选择、填空和手写。答题时隐藏故事、注记与视频。答完 `t105` 或 `t120`，核对自动展开的两个年份。手写屏幕模式在手机横屏写最下一行，点一次「下一步」保留笔迹并展示答案，再点一次清纸切歌。桌面用 Enter 重做同一流程，另检查「纸上」模式。
4. 在目录的「有视频」打开 `t109`，核对静态封面帧、原画档、流畅档、同位置续播。在 iPhone 真机 Safari 上再测一次开播、拖动和返回，含现实弱网。真机与正式 CDN 的验证留在联调和发布阶段。

## 发布顺序

发布时先将素材提交 `285e442` 合入素材仓库并推送，确认固定提交 URL 的音频和视频能返回有效的 206。再合入并发布站点提交和前端验收后的改动。《The Message》原画文件约 30.6 MB，本站只随站点部署题库、封面、故事和波形；第 10 讲约 207 MB 的媒体由素材仓库提供。三语更新说明已在 `changelog.js` 准备为 `2026-12-01c`，发布时可随日期调整。
