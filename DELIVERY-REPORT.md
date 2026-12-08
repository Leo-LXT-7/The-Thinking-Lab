# The Thinking Lab｜English Resources + Words of Wisdom 交付报告

日期：2026-12-03  
项目：`D:\The Thingking Lab - (GPT、豆包工作区）`  
预览：`http://127.0.0.1:4173`

---

## 1. 实际完成

### English Resources

- 新增 `/resources` 页面，7 个资源卡片，桌面 3 列、平板 2 列、移动 1 列。
- 每张卡片只有三件事：官方图标/书封、名称、一句英文简介。
- 整张卡片是外链，新标签打开；没有搜索、分类、标签、评分、排行、打卡、课程。
- 资源名称与链接已按当前官方页面核验：

| 名称 | 链接 | 状态 |
|---|---|---|
| Gemini Notebook | https://notebook.google/ | 官方产品页；2026 年 7 月由 NotebookLM 更名 |
| 每日英语听力 | https://ting.eudic.net/ | 欧路软件官方产品页 |
| ListenLeap | https://www.listenleap.com/ | 官方站 |
| Apple Podcasts | https://podcasts.apple.com/ | 官方站 |
| CGTN | https://www.cgtn.com/ | 官方站 |
| 喜马拉雅 | https://www.ximalaya.com/ | 官方站 |
| 100LS | http://product.m.dangdang.com/detail11783210389-25219-1.html | 书籍介绍页，不是独立 App/官网 |

- 100LS 是韩国作者张同完的“100 天电影听说训练法”，卡片文案按方法本身撰写，没有虚构产品官网。
- 最后一张 100LS 作为整行“书封收束”呈现，避免 7 张卡片在 3 列网格里留下空洞。

### Words of Wisdom

- 新增 `/wisdom` 页面，固定标题 `Words of Wisdom`，副标题 `Great minds. Timeless words.`，中文 `伟大思想，凝结于只言片语。`
- 上方 5 位人物的黑白肖像与英文姓名，点击切换下方金句，无需刷新；移动端人物行可横向滑动。
- 5 人 × 10 条，共 50 条。英文原句为主体，中文译文为辅助；不显示分类、出处、标签、收藏、分享。
- 电子书式排版：无卡片堆叠、轻分隔线、充足留白；英文约 1.5–2rem，中文 16px。
- 页面只展示人物、英文原句、中文译文；`source_title`、`source_url`、`verification_status`、`rights_status` 全部留在数据层。

### 导航与集成

- Header 主导航从 Home / Library 扩展为 Home / Library / Wisdom / Resources。
- Footer Explore 同步增加 Wisdom、Resources。
- 现有 Library、五本书详情、Reader、阅读进度、夜间模式、反馈入口均未改动。
- 移动端 390px 下隐藏 wordmark 文字、保留 BrandMark，四个导航链接可容纳。

---

## 2. 新增及修改文件

**新增**

- `src/pages/ResourcesPage.tsx`
- `src/pages/WisdomPage.tsx`
- `src/content/resources.ts`
- `src/content/wisdom.ts`
- `public/resource-assets/gemini-notebook.svg`
- `public/resource-assets/eudic-ting.png`
- `public/resource-assets/listenleap.png`
- `public/resource-assets/apple-podcasts.png`
- `public/resource-assets/cgtn-logo-title.png`
- `public/resource-assets/ximalaya.png`
- `public/resource-assets/100ls-cover.jpg`

**修改**

- `src/App.tsx`：新增 `/wisdom`、`/resources` 路由。
- `src/components/SiteHeader.tsx`：新增 Wisdom、Resources 导航。
- `src/components/SiteFooter.tsx`：Explore 列增加两个入口。
- `src/styles/global.css`：追加两个模块的布局、卡片、肖像、金句排版与响应式样式；未改 Reader scoped 样式。
- `scripts/verify.mjs`：主导航断言改为 4 个；新增 Resources 7 卡/整卡外链/图标、Wisdom 5 人切换/50 条内容、移动端横向滑动与无溢出等断言。

---

## 3. 页面截图

截图文件（随交付卡片展示）：

- [English Resources｜桌面 1440](delivery-screenshots/resources-desktop.png)
- [English Resources｜移动 390](delivery-screenshots/resources-mobile.png)
- [Words of Wisdom｜桌面 1440（Steve Jobs）](delivery-screenshots/wisdom-desktop.png)
- [Words of Wisdom｜桌面切换 Naval Ravikant](delivery-screenshots/wisdom-naval-desktop.png)
- [Words of Wisdom｜移动 390](delivery-screenshots/wisdom-mobile.png)
- [Words of Wisdom｜移动切换 Charlie Munger](delivery-screenshots/wisdom-munger-mobile.png)

---

## 4. 内容核验

### 资源

- 7 个资源链接逐一打开验证，均为 200 或正常跳转；没有编造链接。
- NotebookLM 已按 2026 年官方更名事实显示为 **Gemini Notebook**，没有继续假装旧名是当前唯一名称。
- ListenLeap 的核心功能（10,000+ 播客、双语字幕、单句/遮挡精听、跟读评分、AI 问答、生词本）与卡片文案一致。
- 每日英语听力的 VOA/BBC/CNN/NPR、每日更新、单句精听、跟读打分、离线下载与卡片文案一致。
- Apple Podcasts、CGTN、喜马拉雅均指向官方主站。
- 100LS 指向中文版书籍介绍页，作者、书名、出版社信息已核对；卡片写的是方法，不是不存在的 App。

### 金句

- 50 条均已进入 `wisdom.ts`，每条保留：`id / person_id / quote_en / quote_zh / source_title / source_url / verification_status / rights_status`。
- 来源优先级：本人演讲/访谈文字稿、官方档案、官方书籍页面；部分无法取得一手全文的条目使用可信媒体转述，并在数据中标记 `verified_secondary`。
- 未收录来源不明的网络鸡汤，也没有把 AI 改写冒充人物原话。
- 中文译文为编辑翻译，不是官方授权译本；已在数据与报告中按“编辑译文”处理。

### 需要明确的待验证项

- **金句版权**：全部 50 条 `rights_status` 均为 `review_pending`。短引用与介绍性引用可能适用合理使用，但未做逐条法律审查，不能声称“全部权利已清”。
- **肖像与图标**：Wisdom 头像复用项目现有五本书的 cover 资产，未新增外部肖像；Resources 图标来自各官方站点用于识别。两者的商用/长期使用授权仍需统一复核。
- **跨浏览器**：本轮只在 Chrome 桌面 1440 与 Chrome 移动仿真 390 下验收，未测 Safari/Firefox 与真机。

---

## 5. 测试结果与验收清单

执行：

```bash
npm run build
node scripts/verify.mjs
```

结果：**127 项检查全部通过**，无 console/page/network error。

- [x] Resources 页面可访问。
- [x] 首批 7 个资源名称与简介准确。
- [x] 已发布资源链接真实有效。
- [x] 资源卡片整卡点击，新标签打开。
- [x] Wisdom 页面可访问。
- [x] 5 位人物可正常切换，无需刷新。
- [x] 英文金句与中文译文一一对应。
- [x] 50 条金句均保留来源与核验字段。
- [x] 两个模块已接入 Header 与 Footer 导航。
- [x] 视觉风格与现有纸感、字体、留白一致。
- [x] 移动端 390px 无横向溢出；人物行可横向滑动。
- [x] 现有 Library、五本书、Reader、阅读进度、夜间模式未受影响。
- [x] `tsc --noEmit` 与 `vite build` 通过。
- [ ] 正式上线：未执行，原因见下。
- [ ] 金句/图标/肖像的逐条权利审查：未完成，标为 `review_pending`。

---

## 6. 尚未解决 / 存在阻塞

1. **没有生产部署入口与授权**：当前只完成本地 production preview，无法声称已上线。需要域名/托管平台/账号或现有部署脚本。
2. **权利审查未闭环**：50 条金句与 7 个资源图标、5 张肖像的使用权限仍待法务/人工复核。
3. **真机与跨浏览器未测**：仅 Chrome 桌面与 390px 仿真。
4. **反馈浮钮在窄屏会压住正文边缘**：这是现有全站组件，不在本轮范围内；在 390px 阅读页上会遮住右侧少量文字，后续可考虑滚动时收起或改为底部条。

---

## 7. 可访问地址

- 本地预览：`http://127.0.0.1:4173`
- 新模块：
  - `http://127.0.0.1:4173/resources`
  - `http://127.0.0.1:4173/wisdom`
- 生产地址：暂无。未获得部署权限，未上线。

---

## 8. 后续迭代建议

1. 先做金句权利清单：按 `source_title` 分组，逐条确认引用范围与署名要求；无法确认的条目先下线。
2. 给 Wisdom 增加“随机一条”入口，但不做每日推送、收藏、评论，保持轻。
3. Resources 可增加“最近核验日期”字段，但不做评分/排行。
4. 移动端反馈按钮在长阅读页改为滚动隐藏、停止滚动再现，减少遮挡。
5. 若上线，补 `sitemap.xml`、Open Graph 分享图与两个新路由的 canonical。
