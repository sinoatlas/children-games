# 儿童游戏

持续积累的家庭儿童游戏资料库，包含纸面游戏和可直接打开的网页游戏。每款游戏独立保存说明、可修改源稿、插画和代码，今后新增游戏都放在这个仓库。

## 游戏总目录

| 游戏 | 一起玩的人 | 内容 | 完整套装 |
|---|---|---|---|
| [玩偶小医院·苏教生物与图画版](games/001-puppet-hospital/README.md) | 3岁妹妹、初一哥哥与父母 | 角色扮演、家庭合作、初一生物 | [ZIP](downloads/001-puppet-hospital/玩偶小医院苏教生物图画版.zip?raw=true) |
| [诗画小舞会](games/002-poetry-dance/README.md) | 3岁女孩与父母 | 舞蹈动作、古诗、汉字、亲子合作 | [ZIP](downloads/002-poetry-dance/诗画小舞会亲子套装.zip?raw=true) |
| [艾莎的冰雪衣橱](games/004-elsa-dress-up/README.md) | 3岁女孩，家长可协助 | [在线玩](https://youyoustar.cn/prince/) · [离线 HTML](games/004-elsa-dress-up/艾莎的冰雪衣橱.html?raw=true) · 15 类 109 项 · 无需打印 | [ZIP](downloads/004-elsa-dress-up/艾莎的冰雪衣橱完整套装.zip?raw=true) |
| [花木兰的锦绣衣橱](games/005-mulan-wardrobe/README.md) | 3岁起，家长可陪玩 | [在线玩](https://youyoustar.cn/mulan/) · [离线 HTML](games/005-mulan-wardrobe/花木兰的锦绣衣橱.html?raw=true) · 101 项搭配 · 6 张花笺 · 无需打印 | [ZIP](downloads/005-mulan-wardrobe/花木兰的锦绣衣橱完整套装.zip?raw=true) |
| [极光追星曲](games/007-aurora-star-rush/README.md) | 3 岁起，家长可陪玩 | [在线玩](https://youyoustar.cn/star/) · [离线 HTML](games/007-aurora-star-rush/极光追星曲.html?raw=true) · 4 位角色 × 4 种座驾 · 三档变速 · 60 秒挑战 · 无需打印 | [ZIP](downloads/007-aurora-star-rush/极光追星曲完整套装.zip?raw=true) |
| [兔兔冰激凌](games/008-bunny-ice-cream/README.md) | 3 岁起，家长可陪玩 | [在线玩](https://youyoustar.cn/bunny/) · [离线 HTML](games/008-bunny-ice-cream/兔兔冰激凌.html?raw=true) · 6 只兔兔 · 3 幅盐城风景 · 星星的明信片 · 无需打印 | [ZIP](downloads/008-bunny-ice-cream/兔兔冰激凌完整套装.zip?raw=true) |
| [木兰辞·替父从军](games/009-mulan-poem/README.md) | 3 岁起，家长可陪玩 | [离线 HTML](games/009-mulan-poem/木兰辞·替父从军.html?raw=true) · 八幕十六种玩法 · 全诗跟读 | [ZIP](downloads/009-mulan-poem/木兰辞·替父从军完整套装.zip?raw=true) |

点击游戏名称查看玩法与开始步骤。纸面游戏下载ZIP后打开其中的“开始这里”，直接使用PDF；网页游戏可下载单文件 HTML 离线打开，完整套装另含源码与家长说明。

## 目录结构

```text
children-games/
├── README.md                  游戏总目录与入口
├── catalog.json               游戏清单：编号、版本、适用对象、下载路径
├── games/
│   ├── 001-puppet-hospital/    玩偶小医院
│   ├── 002-poetry-dance/       诗画小舞会
│   ├── 004-elsa-dress-up/      艾莎的冰雪衣橱（网页）
│   ├── 005-mulan-wardrobe/    花木兰的锦绣衣橱（网页）
│   ├── 007-aurora-star-rush/  极光追星曲（网页）
│   ├── 008-bunny-ice-cream/   兔兔冰激凌（网页）
│   ├── 009-mulan-poem/        木兰辞·替父从军（网页，含四市备马单关）
│   └── 三位编号-游戏短名/     以后新增的游戏
│       ├── README.md          这款游戏的玩法入口与首局打印页码
│       ├── game.json          版本、对象、材料与生成配置
│       ├── printable/         纸面材料或可选操作说明PDF
│       ├── editable/          可修改文字和结构化数据
│       ├── assets/            图片原稿
│       ├── src/               生成脚本或网页源码
│       ├── tools/             预览、构建等维护工具（如有）
│       └── references/        资料来源、图画提示词
├── downloads/                 按游戏编号保存的完整ZIP
├── docs/
│   ├── 新增游戏规范.md        后续统一按这个结构添加
│   ├── 儿童换装游戏设计规范.md 人物、试穿、操作与验收
│   └── templates/            游戏信息与说明模板
├── scripts/
│   ├── build_game.py          重新生成一款游戏的PDF与源稿
│   ├── package_game.py        更新对应完整ZIP
│   ├── preview_dressup.cjs    生成换装游戏试穿对照图
│   └── check_library.py       检查纸面/网页目录、PDF、素材和下载包
├── requirements.txt          PDF生成依赖
├── SHA256SUMS.txt             文件完整性清单
└── AGENTS.md                  本仓库后续维护约定
```

游戏目录使用稳定编号和短名，版本记在`game.json`中；更新同一款游戏时沿用原目录。编号允许留空，不改动其他进行中的游戏，不必新建仓库。

## 第一次建议

- **玩偶小医院**：小熊＋S1细胞证件。规则书第2页；材料第1、3、6、8、10、13、14、17、18页，共九页。
- **诗画小舞会**：小鹅池塘。规则书第2页；材料第1、2、5、7、10页，共五页，只拿水图与水字这一对。
- **艾莎的冰雪衣橱 2.0.0**　[直接打开衣橱](https://youyoustar.cn/prince/)，点一件礼服试穿，再选发型和背景。也可下载 HTML 离线玩。无需打印，可选家长说明只有 1 页。
- **花木兰的锦绣衣橱 1.0.1**　[直接打开衣橱](https://youyoustar.cn/mulan/)，选裙装或骑装。也可以点「花笺」，和木兰一起找齐三样图案，收集花印。可离线玩，无需打印。
- **极光追星曲 1.1.0**　[手机直接打开](https://youyoustar.cn/star/)或[扫码玩](games/007-aurora-star-rush/references/手机扫码玩.png)，点「选角色和座驾」，搭配好再出发。左右换道，上键加速，下键减速，60 秒计分不封顶。无需打印。
- **兔兔冰激凌 1.1.0**　[手机直接打开](https://youyoustar.cn/bunny/)或[扫码玩](games/008-bunny-ice-cream/references/手机扫码玩.png)，点「开始叠叠乐」。对准金圈点一下，跟着《小星星》叠到 6、8、12 层。完成后看全景、存明信片。无需打印。
- **木兰辞·替父从军 2.0.0**　[和木兰出发](games/009-mulan-poem/木兰辞·替父从军.html?raw=true)，从织机前玩到双兔并跑，每幕两个玩法。可选幕、跟读全诗、续玩。保留[原版四市备马](games/009-mulan-poem/木兰辞·四市备马.html?raw=true)。无需打印。

纸面材料按A4、实际大小100%、单面打印，图卡建议彩色。孩子可以指图、坐着做动作或观看，任何环节都能跳过、休息或提前结束。已有两套纸面PDF已核对排版；游戏均尚未实际家庭试玩。

## 修改、生成与新增

做下一款换装游戏时，先看[儿童换装游戏设计规范](docs/儿童换装游戏设计规范.md)，复制[设计与验收单](docs/templates/换装游戏设计与验收单.md)。[试穿图工具](scripts/preview_dressup.cjs)可将同一人物的衣领、发式、全身和整套搭配分别排在一起检查。

先安装依赖，然后在仓库根目录执行：

```powershell
python -m pip install -r requirements.txt
python scripts/build_game.py 001-puppet-hospital
python scripts/build_game.py 002-poetry-dance
python games/004-elsa-dress-up/tools/build_guide.py
node games/004-elsa-dress-up/tools/offline.cjs
node games/004-elsa-dress-up/tools/test-offline.cjs
node games/005-mulan-wardrobe/tools/build.cjs
node games/005-mulan-wardrobe/tools/test.cjs
npm --prefix games/007-aurora-star-rush ci
node games/007-aurora-star-rush/tools/build.cjs
npm --prefix games/007-aurora-star-rush test
npm --prefix games/008-bunny-ice-cream ci
npm --prefix games/008-bunny-ice-cream run build
npm --prefix games/008-bunny-ice-cream test
npm --prefix games/009-mulan-poem ci
npm --prefix games/009-mulan-poem run build
npm --prefix games/009-mulan-poem test
python scripts/package_game.py 001-puppet-hospital
python scripts/check_library.py
```

离线换装游戏可直接打开。重新打包 HTML 需要 Node.js 和 sharp，浏览器测试另需 Playwright。纸面生成器使用Windows黑体`C:\Windows\Fonts\simhei.ttf`；其他系统需替换字体路径。纸面游戏改Markdown不会自动更新PDF，需修改对应生成脚本；冰雪衣橱的家长说明由`editable/操作说明.md`生成。更新后渲染检查PDF，再更新ZIP及目录中的版本信息。校验器可用`--root 路径`验证干净交付快照，仍会检查其中未登记的游戏目录。

新增游戏见[新增游戏规范](docs/新增游戏规范.md)。古诗、生物核对资料和内置ImageGen生成提示词保留在每款游戏的`references/`目录中，插画为虚构人物。

整理日期为 2026 年 12 月 26 日。
