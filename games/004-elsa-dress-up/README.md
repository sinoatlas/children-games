# 艾莎的冰雪衣橱

**[在线玩](https://youyoustar.cn/prince/)　[下载单文件 HTML](艾莎的冰雪衣橱.html?raw=true)　[完整 ZIP](../../downloads/004-elsa-dress-up/艾莎的冰雪衣橱完整套装.zip?raw=true)　[操作说明](printable/家长操作说明.pdf)**

2.0.0 于 2026 年 12 月 12 日上线。电脑、手机和平板可直接打开网址。第一次打开需加载约 8.4 MB 的压缩文件。想离线玩，可把 HTML 保存在电脑上，双击用浏览器打开。完整包请先解压。无需安装或打印，可选家长说明只有 1 页。

![电脑上的试衣镜和衣橱](references/桌面预览.jpg)

## 第一次玩

孩子挑选搭配，家长可协助打开文件和保存照片。适合亲子自由创作，随时可以停下，没有计时、评分或解锁条件。

1. 点一条裙子直接试穿。点「礼服」里的「整套搭配」可以从 12 套主题造型开始。
2. 点「发型」换头发和头饰。「衣裤」包括上衣、半裙、裤子和鞋子。选一件上衣、半裙或裤子会自动切到分体装，下一次选连衣裙时会记住上一套分体搭配。
3. 选中衣物后，点下面的色珠试色。最左边的彩色圆环恢复原色。「放大」可近看发际线、领口和饰品，再点「全身」就能看见裙摆和鞋。
4. 从「魔法」挑翅膀、魔法杖，选小伙伴，再去「背景」切换地点。点「拍照保存」可导出一张带背景、没有按钮的 1200 × 1600 PNG。

## 衣橱

15 类 109 项。其中有连衣裙 18、披风 6、发型 9、头饰 8、上衣 6、半裙 6、裤子 4、鞋子 6、项链 6、手套 4、手包 4、魔法杖 6、翅膀 8、伙伴 6、背景 12。整套预设、换色、重复入口和卸下按钮不计入数量。

- 弯箭头可以撤销和重做。最多保留 50 步，同一套衣服联动替换算一步。「随机」和「还原」也能撤销。
- 收藏最多 24 套，点击照片穿回。「移出」需要再次确认。当前搭配、音效和收藏尝试保存在本机浏览器。清理数据、移动文件、隐私浏览或禁用存储都可能让收藏无法恢复。重要照片请另存。
- 线上和离线版各自保存搭配。新版不会自动导入旧版收藏。网站只提供 2.0.0。[查看上线检查记录](references/deployment-2026-12-12.md)
- [手机预览](references/手机预览.jpg) · [贴合设计与验收](references/离线版说明.md) · [图像来源](references/资料来源.md) · [新增图像提示词](references/studio-prompts.json)

## 维护

`src/studio/` 存放线上和离线共用的界面、目录、人物渲染和交互。两种入口使用同一份 HTML。运行成品无需任何依赖。重新构建时使用 Node.js 和 sharp，测试用 Playwright 与 Chromium。可用环境变量 CHROME 指向本机 Chromium。说明书使用根目录的 Python 依赖和 Windows 黑体。

在仓库根目录运行

```powershell
node games/004-elsa-dress-up/tools/offline.cjs
node games/004-elsa-dress-up/tools/test-offline.cjs
python games/004-elsa-dress-up/tools/build_guide.py
python scripts/package_game.py 004-elsa-dress-up
python scripts/check_library.py
```

验证前应将目录、ZIP 和校验清单同步。工作区有未登记草案时，使用 `--root` 检查只含交付文件的快照。发布 2.0.0 时，将上面构建的 HTML 作为网站的 `prince/index.html`。仓库中较早的 `tools/build.mjs` 和 `tools/publish.py` 用于 1.x，不能用于发布当前版本。家庭实际试玩尚未进行。
