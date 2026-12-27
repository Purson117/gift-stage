# 礼物台 · Gift Stage

打开一座会翻页的城市，送出新年的第一场约会。也可以把三个周末计划藏在塔罗牌里，让朋友亲手抽一个。

**[做跨年礼物](https://purson117.github.io/gift-stage/newyear-studio.html)**　·　[直接开盒](https://purson117.github.io/gift-stage/newyear.html)　·　[做塔罗礼物](https://purson117.github.io/gift-stage/)　·　[抽一张牌](https://purson117.github.io/gift-stage/card.html)　·　[离线下载](https://github.com/Purson117/gift-stage/releases/latest)

![雪港的第一束烟花，网页实录](preview-winter.jpg)

### 跨年礼物机 · 新年第一场日出

1. 选一座最先展开的城市。写下邀请、日期、时间和一句话，给雪港、上海、幻想城各留一个约会地点。背面三行小字可以留给接头暗号、迟到时的约定和雨天备选。
2. 检查双面票的排版，再点预览试开一次。适合写短句。可以复制完整链接，或者保存一份能独立打开的 HTML。
3. 对方轻触星扣就能开盒。烟花过后点城市翻页，点纸票取下，再翻面看约定。可以下载当前城市的日历文件，时间按北京时间（UTC+8）写入。所有日期地点均为虚构示例。

跨年礼物可随时打开，票面时间只用于约会。请用支持 WebGL 2、导入映射和 gzip 流解压的现代浏览器。3D 模型约 13 MB 的页面数据在打开收礼页或预览时加载。网页使用中文，开盒后播放程序合成原声，可静音。

### 离线制作

下载并解压 [Gift-Stage-v0.2.0.zip](https://github.com/Purson117/gift-stage/releases/download/v0.2.0/Gift-Stage-v0.2.0.zip)。跨年礼物打开 New-Year-Studio.html，塔罗打开 Gift-Stage.html。两个编辑器都能离线预览并导出独立的 HTML，给对方发导出的文件即可。部分聊天应用需先保存再用浏览器打开。要生成链接请使用在线编辑器。

![礼物台编辑器与白金星盘的实机预览](preview.png)

### 给一个人留出这个周末

约朋友看一场屋顶电影、坐车去看海，或是一起吃顿很早的早餐。把三个计划分别写在月亮、星光和太阳背后，让对方抽一张。想说的话只有一份，也可以让三张牌翻过来都读到同一封信。

1. 打开编辑器，写上称呼、落款、开场白和三句牌面祝福。示例人名和邀约均为虚构。
2. 选「同一封信」或「三个不同的约定」，写下标题和正文。牌面适合短句，长信可在卡片内上下滚动。
3. 按需开启暗号，写一个朋友会知道答案的小问题。音乐和音效也可以关闭。
4. 点「预览」亲自抽一张。满意后生成链接，先以收礼人身份试开，再把完整链接发给朋友。

**收礼操作**　轻触星盘，抽牌后点「查收礼物」。可以返回重抽。键盘支持回车开场、1 / 2 / 3 选牌、回车查收和 Esc 返回。支持减少动态效果，无法使用 WebGL 时提供简化的阅读模式。

### 分享前请留意

- 这是纯静态网页。编辑器在浏览器内把内容放入网址的 `#` 后面，或写入导出的 HTML。没有登录、云端草稿或收件记录。刷新前请先保存。修改再生成会得到新链接，无法撤回旧链接。
- 拿到链接或文件的人可以留存、转发。跨年邀请及未设暗号的塔罗信息都可直接读到。请避开敏感地点和隐私内容。塔罗设置暗号后只加密信件标题与正文，开场、称呼、祝福、落款和提示仍可见。暗号用于增添惊喜，请勿填写密码、证件或支付信息。
- 部分应用会截断长链接。遇到内容缺失或误显示样例时，请换用下载的 HTML。暗号需要支持 Web Crypto 的浏览器，在线部署请使用 HTTPS。

### 本地运行与修改

仓库已包含静态网页和依赖。直接预览可运行以下命令，再打开 http://localhost:8080/ 。

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory docs
```

修改源码后用 Bun 构建，测试使用 Node.js 22 或更新版本。无需安装运行时包。

```sh
bun run build
bun run test
```

- `src/studio.*` 负责编辑、预览、链接和离线导出。
- `src/gift.js` 定义示例、分享格式与可选的信件加密。只想换故事可以从这里开始。
- `src/card.html`、`src/card.css`、`src/player.js` 和 `src/audio.js` 负责收礼页、三维场景和声音。
- `assets/altar.glb` 是白金星盘模型。换模型时请同步检查 player.js 中的节点名、材质和镜头。
- `src/winter/` 包括跨年编辑器、票面和日历、立体书、烟花与声音，`assets/winter/` 包含原始 GLB。修改示例请编辑 `payload.js`。
- `docs/` 是网站发布目录，`out/` 包含两个单文件编辑器。请勿手改生成文件。

**自行部署**　把 docs 目录完整发布到静态网站即可。GitHub Pages 可选择 main 分支的 /docs。也可以把 docs 作为 Vercel 的静态站点根目录，无需后端或环境变量。

### Contributing

Gift Stage is a browser-based 3D greeting card maker. Write one letter or three invitations, then send a link or a self-contained HTML file. The interface is in Chinese. [Try the editor](https://purson117.github.io/gift-stage/) or [open the demo](https://purson117.github.io/gift-stage/card.html).

[New Year](https://purson117.github.io/gift-stage/newyear-studio.html) opens a pop-up city with fireworks and a two-sided invitation. Flip between three cities and save the date as an ICS file. Times are entered in UTC+8. Invitation links contain the message in plain, reversible encoding.

Ideas for new occasions are welcome. Please include a desktop or portrait preview, fictional sample text and the license for any new assets. Check that existing links, a second draw and offline export still work. Keep personal gifts out of commits, screenshots and issues.

### 许可与素材

项目原创代码、模型和程序化音效使用 [MIT](LICENSE)。随附第三方文件保留各自许可。

- [Three.js r160](https://github.com/mrdoob/three.js/tree/r160) 提供渲染、GLTFLoader 与几何工具，适配了本地导入路径。[MIT](vendor/THREE-LICENSE.txt)
- [Cinzel](https://github.com/NDISCOVER/Cinzel) 的拉丁字符子集来自 @fontsource/cinzel 6.0.0。[SIL Open Font License 1.1](assets/OFL.txt)
