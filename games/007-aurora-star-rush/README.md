# 极光追星曲

**007 · 1.1.0 · 3 岁起可亲子同玩 · 每局 60 秒 · 无需打印，首局 0 页**

[在线玩](https://youyoustar.cn/star/) · [手机扫码玩](references/手机扫码玩.png) · [离线 HTML](极光追星曲.html?raw=true) · [完整套装 ZIP](../../downloads/007-aurora-star-rush/极光追星曲完整套装.zip?raw=true) · [详细玩法](editable/玩法说明.md) · [制作和试玩记录](references/创作与验收.md)

手机可以直接点「在线玩」，无需安装。离线玩时，下载后用支持 WebGL 2 的浏览器打开 **极光追星曲.html**。只留这一个文件就能断网玩。手机文件预览器如果不能操作，请改用浏览器打开。

![熊猫和麋鹿](references/选角色和座驾.jpg)

## 第一局

1. 点「选角色和座驾」，小兔、熊猫、小狐狸、小猫都能搭配冰晶车、麋鹿、白马或火箭雪橇。选好点「开始游戏」。也可以直接用最近选的组合开一局。
2. 点左右大箭头，或直接点路上的金星、粉色音符。电脑可以按 ← 和 →。接到的那一拍会唱得更响。按 ↑ 加速，按 ↓ 减速。每按一次换一档，一档起步，二档 1.5 倍速，三档 2 倍速。
3. 紫蝠和红角球会来捣蛋，往有星星或音符的那条路开。星星加 10 分，音符加 20 分，碰到捣蛋鬼扣 10 分，漏接不扣分。
4. 时间到，一起看本局得分和最高分。点「再玩一次」换一条收集路线。点右上角暂停，随时休息。

加速后旋律也跟着加快，路上持续出现新的星星和音符。60 秒内分数照常累加，没有封顶分值。暂停时点「换搭档」也可以继续原局。角色、座驾、最高分和静音偏好会尝试保存在当前浏览器里，无需注册。网页版和离线版的记录各自保存。

[手机选择](references/手机选择.jpg) · [三档行驶](references/三档.jpg) · [本局结算](references/结算.jpg)

## 修改与验证

[计分与节拍数据](editable/rules.json) · [封面与远景提示词](references/prompts.json) · [素材校验](references/manifest.json) · [Three.js 许可](references/Three-LICENSE.txt)

开发时使用 Node.js 24，在本目录执行以下命令。测试默认使用 Edge，可用环境变量 `CHROME` 指向其他 Chromium 浏览器，或安装 Playwright Chromium。

```powershell
npm ci
npm run build
npm test
node tools/realtime.cjs
```

已完成断网浏览器检查与[公网模拟触控检查](references/deployment-2026-12-17.md)。未用实体手机或与孩子一起试玩。
