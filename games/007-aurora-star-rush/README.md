# 极光追星曲

**007 · 家庭离线版 1.0.0 · 3 岁起可亲子同玩 · 每局 60 秒 · 无需打印，首局 0 页**

[打开游戏](极光追星曲.html) · [完整套装 ZIP](../../downloads/007-aurora-star-rush/极光追星曲完整套装.zip?raw=true) · [详细玩法](editable/玩法说明.md) · [制作和试玩记录](references/创作与验收.md)

下载后用支持 WebGL 2 的浏览器打开 **极光追星曲.html**。只留这一个文件就能断网玩。手机文件预览器如果不能操作，请改用浏览器打开。

![小兔开冰晶车去极光城堡](references/电脑预览.jpg)

## 第一局

1. 点「开始游戏」。小兔自己向前开，先在中间接第一颗星。家长可以跟着哼《小星星》，帮孩子认颜色。
2. 点左右大箭头，或直接点路上的金星、粉色音符。电脑可以按 ← 和 →。接到的那一拍会唱得更响。
3. 紫蝠和红角球会来捣蛋，往有星星或音符的那条路开。星星加 10 分，音符加 20 分，碰到捣蛋鬼扣 10 分，漏接不扣分。
4. 时间到，一起看本局得分和最高分。点「再玩一次」换一条收集路线。点右上角暂停，随时休息。

整局有 24 颗星和 18 个音符，满分 600 分。只在当前浏览器尝试保存最高分和静音偏好，无需注册，不联网。

## 修改与验证

[计分与节拍数据](editable/rules.json) · [封面与远景提示词](references/prompts.json) · [素材校验](references/manifest.json) · [Three.js 许可](references/Three-LICENSE.txt)

开发时使用 Node.js 24，在本目录执行以下命令。测试默认使用 Edge，可用环境变量 `CHROME` 指向其他 Chromium 浏览器，或安装 Playwright Chromium。

```powershell
npm ci
npm run build
npm test
node tools/realtime.cjs
```

已完成断网浏览器检查与模拟触控。未用实体手机或与孩子一起试玩，未部署到网站。
