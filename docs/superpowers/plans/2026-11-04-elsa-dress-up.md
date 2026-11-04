# Elsa Dress-up Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 制作电影风艾莎换装游戏并发布至用户指定的youyoustar.cn/prince。

**Architecture:** 单页静态网页，DOM大按钮与Canvas统一渲染/导出。人物与真实生成的透明服饰图层在固定画布上合成；款式、源图裁片、目标位置与遮挡顺序由配置管理。状态逻辑独立于界面，保存描述数据而非大图。

**Tech Stack:** HTML、CSS、JavaScript ES modules、Canvas 2D、Node内置测试、Python标准库及PDF依赖、内置ImageGen、现有腾讯云静态托管。

**Spec:** `docs/superpowers/specs/2026-11-04-elsa-dress-up-design.md`（用户已于2026-11-04确认按此设计开始制作）。

## Global Constraints

- 新游戏使用 `games/004-elsa-dress-up/`；不修改或提交现有未跟踪003项目和.agents目录。
- 平板横屏优先；左侧13类、中央全身人物、右侧两列三行款式。
- 80项：hair8、headwear8、top6、dress10、skirt6、outer6、gloves4、necklace6、bag4、wand6、shoes6、pants4、background6。
- 人物贴近电影艾莎；母版固定脸、身形、姿势与光源；生成真正透明的图像，不用几何占位图替代人物服饰。
- 撤销30步、收藏12套、浏览器本机持久化、PNG导出、静音；连衣裙与分体装互相切换并保持基础遮盖。
- 默认完整冰蓝长裙；加载失败保留旧装；指定/prince子路径及刷新可用。
- 发布前重新确认现有服务器，备份目标路径，仅发布本游戏，核对文件SHA256。
- 游戏无需打印；一页可选说明PDF须渲染检查。目录、版本、ZIP与哈希一致。

## Review Focus

- 快速连续选衣服：旧的异步图片加载完成不能覆盖最后一次选择（Task 3验证）。
- 损坏/旧版/陌生物品ID存档及存储拒绝：仍能进入完整、可操作的默认装扮（Task 2验证）。
- 连衣裙切换到分体装、卸下与撤销：恢复同一次操作前的完整搭配，避免半套或手持物丢失（Task 2验证）。
- 显示与PNG导出：前后发、握物手指、长裙遮鞋、透明披风的顺序一致（Task 3视觉及导出验证）。
- 子路径发布及缓存：入口、全部图像、脚本和配置在/prince/下正确请求，新版本不混用旧资源（Task 5验证）。

## File structure and interfaces

`games/004-elsa-dress-up/src/index.html`、`styles.css`、`app.mjs`负责页面；`state.mjs`负责纯状态；`render.mjs`负责共享Canvas画面与导出；`catalog.mjs`负责80项数据和分类；`tests/`使用Node内置测试。原始图像、图集与缩略图存`assets/`，全部实际生成提示词与对齐参数存`references/`。`tools/serve.mjs`提供本地/prince/预览，`tools/build.mjs`生成可发布目录与清单；临时产物存被忽略的游戏tmp目录。

## Task 1: 生成母版与服饰素材，锁定图层配置

**Files:** Create `assets/`、`references/image-prompts.json`、`references/asset-layout.json`、`src/catalog.mjs`、`src/tests/catalog.test.mjs`。

**Interfaces:** Produces `categories`、`items`、`itemById`、`presets`、`defaultOutfit`。每个item含`id/category/name/theme`与`parts: [{asset, source, destination, z, ...}]`；坐标在母版画布上统一，图集裁片记录真实源图尺寸。

- [ ] 先写并运行目录契约测试：精确13类80项、ID唯一、6套预设全部有效、每项源图和部件坐标存在，预期因目录模块缺失而失败。
- [ ] 用内置ImageGen生成电影风人物母版、真实透明服饰及背景；可以采用规则网格图集，保留完整原图及每次提示词。先查看母版，再以其为后续编辑参考。
- [ ] 逐图检查实际透明度与清晰度，在配置中标定裁片、统一目标坐标和多部件顺序；源图不通过程序重画或用占位图替换。
- [ ] 实现catalog导出，运行 `node --test games/004-elsa-dress-up/src/tests/catalog.test.mjs`。
  Expected: 全部目录契约测试通过，13类80项计数正确。
- [ ] 保存一张默认搭配与代表混搭的目视检查记录后提交本任务资产与配置。

## Task 2: 搭配状态、撤销与安全存档

**Files:** Create `src/state.mjs`、`src/tests/state.test.mjs`。

**Interfaces:** Consumes Task 1 catalog。Produces `createState()`、`selectItem(state,id)`、`applyPreset(state,id)`、`undo(state)`、`serialize(state)`、`restore(text)`、`saveFavorite(state)`；返回新状态，历史操作以完整outfit为单位。

- [ ] 先写行为测试，覆盖长裙/上衣/短裙/裤子的切换、上一套分体装恢复、卸下、撤销30步、收藏12套、未知ID与损坏存档回退；运行并确认缺失实现导致失败。
- [ ] 实现上述纯函数，保存版本化的ID和静音设置，规范基础衣服回退；收藏只保存搭配描述。
- [ ] 运行 `node --test games/004-elsa-dress-up/src/tests/*.test.mjs`。
  Expected: 所有目录与状态测试通过，无半套状态或无效ID。
- [ ] 提交状态与测试。

## Task 3: 平板界面、画面合成和PNG导出

**Files:** Create `src/index.html`、`src/styles.css`、`src/app.mjs`、`src/render.mjs`、`src/tests/render.test.mjs`、`tools/serve.mjs`、`tools/build.mjs`。

**Interfaces:** Consumes Tasks 1/2；renderer produces `loadOutfit(outfit)`、`drawScene(canvas,outfit,assets)`、`exportScene(outfit)`，屏幕和导出使用同一绘制路径。UI仅在最新选择所需图像加载完成后提交显示，过期请求丢弃。

- [ ] 先写渲染行为测试：部件按z稳定排序、不同子路径资源解析、较慢旧请求不覆盖新请求、失败保持旧搭配；运行确认失败。
- [ ] 实现渲染和资源缓存；后发/披风在人物后，裙摆在鞋前，前发及指节在对应部件前。图像导出与舞台使用相同部件列表。
- [ ] 实现三栏大按钮、款式分页、六套预设、收藏相册、撤销、复原、静音、导出以及初始化重试；存储失败不阻止游戏。
- [ ] 实现本地静态预览及产物复制：`node games/004-elsa-dress-up/tools/build.mjs`；`node games/004-elsa-dress-up/tools/serve.mjs`。
- [ ] 运行全部Node测试；在1024×768、1180×820和竖屏浏览器检查全部入口、快速点选、存档和导出。检查头发×头饰及衣服/罩衣/手持物代表性组合，修复实际可见问题。
  Expected: 所有测试通过、无缺失资源与控制台错误，人物全身、衣服与手持物衔接自然；保存截图和导出PNG。
- [ ] 提交可玩的网页。

## Task 4: 仓库登记、可选说明与完整包

**Files:** Create 游戏README、game.json、editable说明、printable家长说明.pdf、references资料来源与验收记录；Modify 根README、catalog.json、scripts/check_library.py、SHA256SUMS.txt；Create downloads/004-elsa-dress-up完整ZIP。

**Interfaces:** Consumes可玩的静态产物与80项配置；produces支持网页类型且保留纸面游戏验证的仓库校验器、统一版本1.0.0与可用ZIP。

- [ ] 先写网页校验的回归测试：网页游戏不强制打印材料与卡片JSON，缺失网页入口或图像应失败，旧纸面分支仍完整验证；运行确认现有脚本不支持网页类型。
- [ ] 按上述接口最小修改校验器；ZIP校验覆盖新网页游戏的每个有效文件。
- [ ] 使用PDF技能制作并渲染检查一页操作说明，README明确“无需打印”。登记总目录与版本并打包。
- [ ] 运行Node完整测试、Python校验回归测试及 `python scripts/check_library.py`；现有未跟踪003目录隔离到只含本次已跟踪文件的验证快照后再次验证，不改动003本身。清单只纳入交付文件，不纳入既有未跟踪工作。
  Expected: 干净交付快照中原两款与新网页游戏全部通过、ZIP逐文件一致、哈希清单有效；当前目录存在的未登记003另行记录。
- [ ] 提交本任务。

## Task 5: 独立审阅、指定路径发布与公网验收

**Files:** Create `references/deployment-2026-11-04.md`及对应本机发布回执；发布用临时文件不提交凭证。

**Interfaces:** Consumes通过测试和目视验收的产物；produces https://youyoustar.cn/prince/ 在线游戏与服务端/公网校验记录。

- [ ] 按requesting-code-review技能进行一次全改动独立审阅，处理影响孩子操作、资产渲染、存档和发布的问题并验证。
- [ ] 用腾讯云部署技能的doctor与只读服务器检查核实Nginx站点根目录、/prince现状和其他现有站点哈希；不读取或输出凭证。
- [ ] 备份既有目标，暂存上传，校验全部文件SHA256，再切换新目录；失败恢复。用户已授权该路径发布，不重复申请发布许可。
- [ ] 公网核对/prince及/prince/、全部静态资源与页面版本；浏览器实测换装、撤销、收藏、刷新及导出。核对其他站点目录和服务器配置未被改动。
  Expected: 两种入口均可到达游戏，所有文件哈希与本机构建一致，主要操作可用且无缺失资源。
- [ ] 更新验收记录、包与必要哈希后提交并推送到用户指定仓库；回读远程文件，交付网址与完整包。若远程当前分支有既有未合并历史，采用只包含本任务提交的分支归档，保持用户原分支。

## Execution choice

用户已明确“按这份设计开始制作”。实现者直接在本轮逐项执行，末尾独立审阅；不再为执行方式请求重复确认。复用现有功能分支checkout，保留003未跟踪工作；通过干净交付快照验证库级完整性。
