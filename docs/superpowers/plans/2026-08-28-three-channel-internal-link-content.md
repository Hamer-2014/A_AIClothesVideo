# Three-Channel Internal-Link Content Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 新增 TikTok / Reels、独立站新品上架和在线电商平台三个商业场景的英文优先双语指南，并完整接入现有内链与 SEO 注册体系。

**Architecture:** 继续使用 `src/lib/guides/catalog.ts` 的 registry-driven 结构，不新增路由组件或渲染字段。三个 `GuideArticle` 记录自动驱动英文与中文文章页、指南索引和三图专题页；`src/lib/seo/site.ts` 单独注册 sitemap 与语言 alternate，内容规划文档保存 Content Brief 和发布边界。

**Tech Stack:** Next.js 16 App Router、React 19、TypeScript、Vitest、Testing Library、ESLint。

---

## 工作区边界

- 当前工作区已有 Shopify SEO 内容的未提交修改，必须在其上继续，不能重置或覆盖。
- `docs/marketing/` 是用户未跟踪内容，本计划不得读取后修改、移动、删除或加入暂存区。
- 不修改首页、工作台、支付、鉴权、数据库、Provider 或 worker 生产代码。
- 不 commit、push 或 deploy；用户未授权这些操作。
- `src/app/api/internal/virtual-try-on/tick/route.test.ts` 的既有未提交测试隔离修改不属于本批内容，不扩大它。

## 文件映射

- Modify: `src/lib/guides/catalog.ts`：新增 3 个 slug 和 3 组完整双语 `GuideArticle`。
- Modify: `src/lib/guides/catalog.test.ts`：保护 16 篇目录、商业路径和禁止承诺。
- Modify: `src/app/guides/guides.test.tsx`：保护双语索引发现和静态参数。
- Modify: `src/app/three-images-to-clothing-video/page.test.tsx`：保护父页面发现 16 篇文章。
- Modify: `src/lib/seo/site.ts`：注册 6 个双语公开 URL。
- Modify: `src/app/sitemap.test.ts`：保护 6 个 URL、日期和 alternate。
- Modify: `docs/seo/INTERNAL_LINK_CONTENT_PACK_2026-08-03.md`：同步 16 篇内容树、Content Brief 和验收数量。
- Preserve: `src/components/public/guide-pages.tsx`、动态路由和首页；现有 registry 已能渲染新记录。

### Task 1: 用失败测试锁定三篇文章与六个 URL

**Files:**
- Modify: `src/lib/guides/catalog.test.ts`
- Modify: `src/app/guides/guides.test.tsx`
- Modify: `src/app/three-images-to-clothing-video/page.test.tsx`
- Modify: `src/app/sitemap.test.ts`

- [ ] **Step 1: 把内容目录预期从 13 篇改为 16 篇**

在 `src/lib/guides/catalog.test.ts` 的 `guideSlugs` 精确数组末尾加入：

```ts
"ai-clothing-video-for-tiktok-reels",
"clothing-product-launch-video-from-photos",
"clothing-product-video-for-marketplaces",
```

并把测试名改为：

```ts
it("publishes sixteen complete English-first bilingual guides", () => {
```

- [ ] **Step 2: 增加三篇商业路径断言**

在 `catalog.test.ts` 增加以下完整测试。测试只检查可验证内容契约，不对整篇正文做脆弱快照：

```ts
it.each([
  {
    slug: "ai-clothing-video-for-tiktok-reels" as const,
    enTitle: "How to create an AI clothing video for TikTok and Instagram Reels",
    zhTitle: "如何用三张服装图制作 TikTok 和 Reels 短视频？",
    bodyLink: "/guides/choose-background-for-clothing-video",
  },
  {
    slug: "clothing-product-launch-video-from-photos" as const,
    enTitle: "How to create a clothing product launch video from photos",
    zhTitle: "如何用商品图制作服装新品上架视频？",
    bodyLink: "/guides/when-to-reshoot-clothing-photos",
  },
  {
    slug: "clothing-product-video-for-marketplaces" as const,
    enTitle: "How to prepare a clothing product video for online marketplaces",
    zhTitle: "如何为电商平台准备服装商品视频？",
    bodyLink: "/guides/review-clothing-video-before-publishing",
  },
])("gives $slug a complete commercial path without unsupported claims", ({
  slug,
  enTitle,
  zhTitle,
  bodyLink,
}) => {
  const guide = guideArticles[slug];
  const copy = JSON.stringify(guide);

  expect(guide.en.title).toBe(enTitle);
  expect(guide["zh-CN"].title).toBe(zhTitle);
  expect(guide.parentHref).toBe("/three-images-to-clothing-video");
  expect(guide.relatedSlugs).toHaveLength(2);
  expect(guide.ctaHref).toBe("/workspace?mode=trial&preset=minimal_studio");
  expect(copy).toContain(bodyLink);
  expect(copy).not.toMatch(/guaranteed|guarantee traffic|conversion uplift|100%/i);
});
```

- [ ] **Step 3: 更新双语索引与静态参数断言**

在 `src/app/guides/guides.test.tsx` 的英文索引测试加入：

```ts
expect(screen.getByRole("link", { name: "How to create an AI clothing video for TikTok and Instagram Reels" }))
  .toHaveAttribute("href", "/guides/ai-clothing-video-for-tiktok-reels");
expect(screen.getByRole("link", { name: "How to create a clothing product launch video from photos" }))
  .toHaveAttribute("href", "/guides/clothing-product-launch-video-from-photos");
expect(screen.getByRole("link", { name: "How to prepare a clothing product video for online marketplaces" }))
  .toHaveAttribute("href", "/guides/clothing-product-video-for-marketplaces");
```

在中文索引测试加入：

```ts
expect(screen.getByRole("link", { name: "如何用三张服装图制作 TikTok 和 Reels 短视频？" }))
  .toHaveAttribute("href", "/zh/guides/ai-clothing-video-for-tiktok-reels");
expect(screen.getByRole("link", { name: "如何用商品图制作服装新品上架视频？" }))
  .toHaveAttribute("href", "/zh/guides/clothing-product-launch-video-from-photos");
expect(screen.getByRole("link", { name: "如何为电商平台准备服装商品视频？" }))
  .toHaveAttribute("href", "/zh/guides/clothing-product-video-for-marketplaces");
```

在 `generateStaticParams()` 预期数组末尾加入：

```ts
{ slug: "ai-clothing-video-for-tiktok-reels" },
{ slug: "clothing-product-launch-video-from-photos" },
{ slug: "clothing-product-video-for-marketplaces" },
```

- [ ] **Step 4: 更新三图专题页的父页面发现断言**

在 `src/app/three-images-to-clothing-video/page.test.tsx` 的英文与中文测试分别加入 Task 1 Step 3 的三个标题与本地化 URL 断言，并把两处文章链接数量从 `13` 改为 `16`：

```ts
expect(within(guides).getAllByRole("link")).toHaveLength(16);
```

- [ ] **Step 5: 更新 sitemap 预期**

在 `src/app/sitemap.test.ts` 的 `expectedLastModified` 中加入：

```ts
"/guides/ai-clothing-video-for-tiktok-reels": "2026-08-28",
"/guides/clothing-product-launch-video-from-photos": "2026-08-28",
"/guides/clothing-product-video-for-marketplaces": "2026-08-28",
"/zh/guides/ai-clothing-video-for-tiktok-reels": "2026-08-28",
"/zh/guides/clothing-product-launch-video-from-photos": "2026-08-28",
"/zh/guides/clothing-product-video-for-marketplaces": "2026-08-28",
```

- [ ] **Step 6: 运行 RED 测试并确认失败原因**

Run:

```powershell
pnpm vitest run src/lib/guides/catalog.test.ts src/app/guides/guides.test.tsx src/app/three-images-to-clothing-video/page.test.tsx src/app/sitemap.test.ts
```

Expected: FAIL。失败必须指出 3 个 slug、6 个标题/链接或 6 个 sitemap URL 尚不存在；如果是语法或模块错误，先修正测试后重跑，直到得到预期行为失败。

### Task 2: 实现 TikTok / Instagram Reels 双语指南

**Files:**
- Modify: `src/lib/guides/catalog.ts`
- Test: `src/lib/guides/catalog.test.ts`

- [ ] **Step 1: 注册 slug**

在 `guideSlugs` 当前 Shopify slug 后加入：

```ts
"ai-clothing-video-for-tiktok-reels",
```

- [ ] **Step 2: 新增完整 GuideArticle**

在 `guideArticles` 的 Shopify 记录后新增 `ai-clothing-video-for-tiktok-reels`。字段必须使用以下精确契约：

```ts
"ai-clothing-video-for-tiktok-reels": {
  slug: "ai-clothing-video-for-tiktok-reels",
  parentHref: "/three-images-to-clothing-video",
  ctaHref: "/workspace?mode=trial&preset=minimal_studio",
  relatedSlugs: [
    "choose-clothing-video-aspect-ratio",
    "choose-clothing-video-length",
  ],
  imageSrc: "/demo/cases/burgundy-midi-dress/virtual-try-on-homepage-8s-poster.webp",
  en: {
    metadataTitle: "AI clothing video for TikTok and Instagram Reels | AI Clothes Video",
    title: "How to create an AI clothing video for TikTok and Instagram Reels",
    description: "Plan a clothing video for TikTok or Instagram Reels from three matched product images. Keep the garment recognizable, test one 8-second shot, protect vertical crops, and review the real post preview.",
    eyebrow: "Seller guide · Social product video",
    directAnswer: "Start with one SKU and one buyer question. Use matched front, back, and detail images to create a restrained 8-second first version, then preview the complete vertical post before adding more shots or stronger scene direction.",
    imageAlt: "Poster frame from an approved 8-second front-facing clothing video workflow",
    imageCaption: "This approved 8-second workflow excerpt keeps the adult model and garment front-facing. It does not prove that unsupported turns, scenes, or platform outcomes are available.",
    parentLabel: "See how three matched images define available clothing shots",
    sections: [
      {
        heading: "Make the garment recognizable before adding atmosphere",
        paragraphs: [
          ["A social product video still needs to identify the item being sold. Open with a readable silhouette, visible color, and one supported feature instead of hiding the garment behind rapid cuts or an invented location."],
          ["The ", { href: "/three-images-to-clothing-video", label: "three-image clothing video workflow" }, " assigns front, back, and detail evidence before style affects the shot. That boundary matters even when the destination is a short-form feed."],
        ],
        bullets: [
          "Use one SKU and one visible product claim in the opening shot.",
          "Keep text, controls, and crop away from important garment details.",
          "Treat music, captions, and publishing copy as later channel work, not source evidence.",
        ],
      },
      {
        heading: "Validate one 8-second information task first",
        paragraphs: [
          ["An 8-second first version lets you inspect whether the chosen image, preset, and motion communicate one useful fact. A longer sequence is justified only when each additional shot answers another buyer question."],
          ["Use the ", { href: "/guides/choose-clothing-video-length", label: "clothing video length guide" }, " to decide whether 16, 24, or 32 seconds adds supported information instead of repetition."],
        ],
        numberedItems: [
          "Name the single product fact the first shot should show.",
          "Choose the source image that visibly proves it.",
          "Generate with restrained motion and review the complete result.",
          "Add another shot only when a different source image supports it.",
        ],
      },
      {
        heading: "Check the vertical crop in the real post preview",
        paragraphs: [
          ["A 9:16 canvas can suit a vertical feed, but the garment still needs breathing room around the neckline, sleeves, hem, and any visible print. Interface overlays and device crops vary, so inspect the actual draft instead of trusting the export alone."],
          ["Compare the ", { href: "/guides/choose-clothing-video-aspect-ratio", label: "9:16, 1:1, and 16:9 composition trade-offs" }, " before locking the source crop."],
        ],
      },
      {
        heading: "Do not invent a lifestyle scene the images cannot support",
        paragraphs: [
          ["A social destination does not authorize a cafe, street, beach, model turn, or other unprovided scene. Without scene evidence, use a restrained product treatment. Without verified model views, do not request a turn."],
          ["Use the ", { href: "/guides/choose-background-for-clothing-video", label: "clean versus lifestyle background guide" }, " to separate presentation choices from garment evidence."],
        ],
      },
      {
        heading: "Review the post as a product claim",
        paragraphs: [
          ["Compare stable frames with all three source images, then inspect crop, cover, captions, audio, and the platform's current publishing requirements. AI Clothes Video does not publish to TikTok or Instagram and cannot guarantee reach or approval."],
        ],
      },
    ],
    relatedHeading: "Prepare a focused social first version",
    ctaTitle: "Have three matched images for one social product test?",
    ctaBody: "Create one low-risk 8-second trial, review the vertical composition, and add more shots only when the source set supports them.",
    ctaLabel: "Create an 8-second social trial",
  },
  "zh-CN": {
    metadataTitle: "TikTok 和 Reels 服装商品图生成视频指南｜AI Clothes Video",
    title: "如何用三张服装图制作 TikTok 和 Reels 短视频？",
    description: "用三张同款商品图规划 TikTok 或 Instagram Reels 服装视频：保持商品可识别，先测试一个 8 秒镜头，保护竖屏构图并检查真实发布预览。",
    eyebrow: "卖家指南 · 社媒商品视频",
    directAnswer: "从一个 SKU 和一个买家问题开始。使用同款正面、背面和细节图生成克制的 8 秒首版，检查完整竖屏预览后，再决定是否增加镜头或更强的场景表达。",
    imageAlt: "通过复核的成人正面 8 秒服装视频工作流封面帧",
    imageCaption: "这段通过复核的 8 秒工作流片段保持成人模特与服装正面展示，不代表未获素材支持的转身、场景或平台效果也可实现。",
    parentLabel: "了解三张同款图片如何限定可用服装镜头",
    sections: [
      {
        heading: "先让商品可识别，再增加氛围",
        paragraphs: [
          ["社媒商品视频首先仍要让买家认出正在销售的服装。开场应保持版型、颜色和一个有依据的特征清楚可见，不要用快速切换或虚构地点遮住商品。"],
          ["", { href: "/three-images-to-clothing-video", label: "三张服装图生成视频流程" }, "会在风格影响镜头前分配正面、背面和细节证据；即使发布到短视频信息流，这条边界也不能取消。"],
        ],
        bullets: [
          "开场镜头只展示一个 SKU 和一个可见商品信息。",
          "让文字、平台控件和裁切避开领口、袖口、印花与下摆。",
          "音乐、字幕和发布文案属于后续渠道编辑，不是商品素材证据。",
        ],
      },
      {
        heading: "先验证一个 8 秒信息任务",
        paragraphs: [
          ["8 秒首版用于检查素材、风格和运动能否共同传达一个有效事实。只有后续镜头确实回答另一个买家问题时，更长序列才有意义。"],
          ["使用", { href: "/guides/choose-clothing-video-length", label: "服装视频时长指南" }, "判断 16、24 或 32 秒是否增加了有依据的信息，而不是重复。"],
        ],
        numberedItems: [
          "写明首个镜头要展示的单一商品事实。",
          "选择一张确实包含该证据的素材。",
          "使用克制运动生成并检查完整结果。",
          "只有另一张素材支持新信息时才增加镜头。",
        ],
      },
      {
        heading: "在真实发布草稿中检查竖屏裁切",
        paragraphs: [
          ["9:16 可以适配竖屏信息流，但领口、袖子、下摆和可见印花周围仍要保留安全空间。平台控件和设备裁切会变化，应检查真实草稿，而不是只看导出文件。"],
          ["确定源图裁切前，对比", { href: "/guides/choose-clothing-video-aspect-ratio", label: "9:16、1:1 与 16:9 的构图取舍" }, "。"],
        ],
      },
      {
        heading: "不要生成素材无法支持的生活方式场景",
        paragraphs: [
          ["社媒用途不等于可以凭空增加咖啡馆、街道、海边、模特转身或其他未提供场景。没有场景证据时采用克制商品展示；没有通过核验的模特视角时，不要求转身。"],
          ["通过", { href: "/guides/choose-background-for-clothing-video", label: "干净背景与生活方式背景指南" }, "区分展示选择和商品证据。"],
        ],
      },
      {
        heading: "把发布内容当作商品陈述核对",
        paragraphs: [
          ["把稳定帧与三张源图逐项比较，再检查裁切、封面、字幕、音频和平台当前发布要求。AI Clothes Video 不会直接发布到 TikTok 或 Instagram，也不保证流量或审核结果。"],
        ],
      },
    ],
    relatedHeading: "继续准备聚焦的社媒首版",
    ctaTitle: "已经准备好一个社媒测款 SKU 的三张同款图片了吗？",
    ctaBody: "先生成一条低风险 8 秒试用视频，检查竖屏构图，再只为素材支持的信息增加镜头。",
    ctaLabel: "生成 8 秒社媒试用版",
  },
},
```

- [ ] **Step 3: 运行目录测试确认 TikTok 记录通过、另外两篇仍按预期失败**

Run:

```powershell
pnpm vitest run src/lib/guides/catalog.test.ts
```

Expected: TikTok 对应参数化用例通过；目录数组及另外两篇仍 FAIL。

### Task 3: 实现新品上架与电商平台双语指南

**Files:**
- Modify: `src/lib/guides/catalog.ts`
- Test: `src/lib/guides/catalog.test.ts`

- [ ] **Step 1: 注册另外两个 slug**

在 `guideSlugs` 的 TikTok slug 后加入：

```ts
"clothing-product-launch-video-from-photos",
"clothing-product-video-for-marketplaces",
```

- [ ] **Step 2: 新增新品上架 GuideArticle**

在 TikTok 记录后新增以下完整记录：

```ts
"clothing-product-launch-video-from-photos": {
  slug: "clothing-product-launch-video-from-photos",
  parentHref: "/three-images-to-clothing-video",
  ctaHref: "/workspace?mode=trial&preset=minimal_studio",
  relatedSlugs: ["check-clothing-images-match", "plan-clothing-video-shots"],
  imageSrc: "/demo/cases/structured-blazer/front.webp",
  en: {
    metadataTitle: "Clothing product launch video from photos | AI Clothes Video",
    title: "How to create a clothing product launch video from photos",
    description: "Prepare a clothing product launch video from matched photos. Freeze the sellable SKU, verify front, back, and detail evidence, test one 8-second shot, and review the listing before launch.",
    eyebrow: "Seller guide · New SKU launch",
    directAnswer: "Create the video only after the sellable SKU is fixed. Verify one matched front, back, and detail set, use one buyer question to plan an 8-second first version, and expand only after the result still matches the product that will go live.",
    imageAlt: "Synthetic front product image of a cobalt structured blazer prepared for controlled video testing",
    imageCaption: "This cobalt blazer is a synthetic source-ready asset, not a customer case or a reviewed video output. Its front, back, and detail images define the facts a future launch video may show.",
    parentLabel: "See how three matched product images define available shots",
    sections: [
      {
        heading: "Freeze the sellable SKU before producing video",
        paragraphs: [
          ["Do not start batch video production while color, trim, hardware, print placement, or production version is still changing. The video should describe the item buyers can actually order, not an earlier sample."],
          ["Record the SKU, colorway, sample version, launch destination, and first buyer question before selecting source images."],
        ],
        bullets: [
          "Confirm the current sellable color and production version.",
          "Separate materially different variants into their own source sets.",
          "Hold video expansion when the listing images and physical sample disagree.",
        ],
      },
      {
        heading: "Build one traceable front, back, and detail set",
        paragraphs: [
          ["The ", { href: "/three-images-to-clothing-video", label: "three-image clothing video workflow" }, " uses explicit source roles rather than three arbitrary uploads. Each image must belong to the launch SKU and answer a different visible question."],
          ["Run the ", { href: "/guides/check-clothing-images-match", label: "same-SKU image consistency checklist" }, " before generation. Compare silhouette, color, seams, print position, closures, buttons, and other trim side by side."],
        ],
      },
      {
        heading: "Reshoot missing product facts instead of prompting around them",
        paragraphs: [
          ["A clean re-export can fix file size, format, or excessive empty space. It cannot prove a missing back, covered closure, unreadable fabric detail, or conflicting production version."],
          ["Use the ", { href: "/guides/when-to-reshoot-clothing-photos", label: "clothing photo reshoot decision guide" }, " to separate technical delivery problems from evidence gaps that need a new photograph."],
        ],
        table: {
          headers: ["Issue", "Launch action", "Boundary"],
          rows: [
            ["Large file or wrong format", "Re-export the original", "Keep visible product detail"],
            ["Missing or covered view", "Photograph the exact SKU again", "Do not generate the missing fact"],
            ["Conflicting trim or color", "Confirm the sellable version", "Do not merge variants"],
          ],
        },
      },
      {
        heading: "Plan one buyer question for the 8-second first version",
        paragraphs: [
          ["The first video does not need to summarize the entire launch. It needs to answer one useful question with evidence, such as the front silhouette, back closure, or one photographed detail."],
          ["Use the ", { href: "/guides/plan-clothing-video-shots", label: "clothing product video shot-list guide" }, " to map each buyer question to a source image and restrained motion."],
        ],
        numberedItems: [
          "Name the first buyer question.",
          "Select the source image that proves the answer.",
          "Generate one low-risk 8-second version.",
          "Compare stable frames with the complete source set.",
          "Add another shot only after the first version passes review.",
        ],
      },
      {
        heading: "Review the complete launch placement before going live",
        paragraphs: [
          ["Preview the final crop, cover, neighboring product images, title, selected variant, and full playback in the actual storefront. Confirm rights and product claims before publishing."],
          ["A source-ready asset is not a finished result. The cobalt blazer shown here still needs generation and review before it can represent an approved launch video."],
        ],
      },
    ],
    relatedHeading: "Prepare the first launch version",
    ctaTitle: "Is one sellable SKU and its three-image set ready?",
    ctaBody: "Create one low-risk 8-second trial, compare it with the launch images, and expand only after the product facts remain accurate.",
    ctaLabel: "Create the first launch video trial",
  },
  "zh-CN": {
    metadataTitle: "服装新品商品图生成上架视频指南｜AI Clothes Video",
    title: "如何用商品图制作服装新品上架视频？",
    description: "用同款商品图准备服装新品上架视频：确认实际在售 SKU，核对正面、背面和细节证据，测试一个 8 秒镜头，并在上线前检查真实商品页。",
    eyebrow: "卖家指南 · 新 SKU 上架",
    directAnswer: "只有实际在售 SKU 确认后才开始制作视频。核对同款正面、背面和细节素材，用一个买家问题规划 8 秒首版；结果仍与即将上线的商品一致后，再扩展更多镜头。",
    imageAlt: "为受控视频测试准备的钴蓝结构化西装合成正面商品图",
    imageCaption: "这件钴蓝西装是合成 source-ready 素材，不是客户案例或已复核成片。其正面、背面和细节图决定未来上架视频能够展示哪些商品事实。",
    parentLabel: "了解三张同款商品图如何决定可用镜头",
    sections: [
      {
        heading: "先确认实际在售 SKU，再制作视频",
        paragraphs: [
          ["当色号、辅料、五金、印花位置或生产版本仍在变化时，不要开始批量生成。视频必须描述买家实际能够下单的商品，而不是更早的样衣。"],
          ["选择素材前，先记录 SKU、色号、样衣版本、上架位置和首个买家问题。"],
        ],
        bullets: [
          "确认当前在售颜色和生产版本。",
          "存在实质差异的变体使用独立素材组。",
          "商品图与实物样衣冲突时暂停扩展视频。",
        ],
      },
      {
        heading: "建立可追溯的正面、背面和细节素材组",
        paragraphs: [
          ["", { href: "/three-images-to-clothing-video", label: "三张服装图生成视频流程" }, "使用明确素材角色，而不是接收三张任意图片。每张图都必须属于即将上架的 SKU，并回答不同的可见问题。"],
          ["生成前执行", { href: "/guides/check-clothing-images-match", label: "同款图片一致性清单" }, "，并排核对版型、颜色、接缝、印花位置、开合、纽扣和其他辅料。"],
        ],
      },
      {
        heading: "商品事实缺失时补拍，不用提示词绕过去",
        paragraphs: [
          ["重新导出可以解决文件过大、格式错误或留白过多，但不能证明缺失背面、被遮挡开合、看不清的面料细节或冲突的生产版本。"],
          ["使用", { href: "/guides/when-to-reshoot-clothing-photos", label: "服装图片是否需要重拍的判断指南" }, "区分技术交付问题和必须重新拍摄的证据缺口。"],
        ],
        table: {
          headers: ["问题", "上架处理", "边界"],
          rows: [
            ["文件过大或格式错误", "从原图重新导出", "保留可见商品细节"],
            ["视角缺失或被遮挡", "重新拍摄准确 SKU", "不要生成缺失事实"],
            ["辅料或颜色冲突", "确认实际在售版本", "不要合并不同变体"],
          ],
        },
      },
      {
        heading: "用一个买家问题规划 8 秒首版",
        paragraphs: [
          ["首条视频不必概括整个新品上架，它只需要用真实证据回答一个有效问题，例如正面版型、背部开合或一个已拍摄细节。"],
          ["使用", { href: "/guides/plan-clothing-video-shots", label: "服装商品视频分镜清单" }, "把每个买家问题对应到源图和克制运动。"],
        ],
        numberedItems: [
          "写明首个买家问题。",
          "选择能够证明答案的素材图。",
          "生成一条低风险 8 秒版本。",
          "把稳定帧与完整素材组核对。",
          "首版通过复核后才增加镜头。",
        ],
      },
      {
        heading: "上线前检查完整商品页位置",
        paragraphs: [
          ["在真实店铺中预览最终裁切、封面、相邻商品图、标题、选中变体和完整播放效果，并在发布前确认授权与商品陈述。"],
          ["source-ready 素材不是完成结果。这里展示的钴蓝西装仍需经过生成和复核，才能成为通过验收的新品视频。"],
        ],
      },
    ],
    relatedHeading: "继续准备新品首版",
    ctaTitle: "一个在售 SKU 和它的三张同款图片都准备好了吗？",
    ctaBody: "先生成一条低风险 8 秒试用视频，与上架素材逐项核对；商品事实保持准确后再扩展。",
    ctaLabel: "生成新品上架首版视频",
  },
},
```

- [ ] **Step 3: 新增电商平台 GuideArticle**

在新品上架记录后新增以下完整记录：

```ts
"clothing-product-video-for-marketplaces": {
  slug: "clothing-product-video-for-marketplaces",
  parentHref: "/three-images-to-clothing-video",
  ctaHref: "/workspace?mode=trial&preset=minimal_studio",
  relatedSlugs: ["choose-clothing-video-aspect-ratio", "choose-clothing-video-length"],
  imageSrc: "/demo/cases/knit-cardigan/front.webp",
  en: {
    metadataTitle: "Clothing product video for online marketplaces | AI Clothes Video",
    title: "How to prepare a clothing product video for online marketplaces",
    description: "Create an accurate clothing video master from three matched images, then adapt duration, aspect ratio, cover, and export to the current requirements of each online marketplace.",
    eyebrow: "Seller guide · Marketplace video",
    directAnswer: "Create one product-accurate master first, then adapt it for each marketplace's real listing placement and current rules. Do not use channel adaptation to introduce a view, detail, or product claim that the source images never proved.",
    imageAlt: "Synthetic front product image of a sage rib-knit cardigan prepared for clean marketplace motion",
    imageCaption: "This cardigan is a synthetic source-ready set, not a customer case or finished marketplace video. Its visible knit, neckline, buttons, and silhouette define the available product evidence.",
    parentLabel: "See how a three-image source set defines the master video",
    sections: [
      {
        heading: "Create an accurate master before adapting channels",
        paragraphs: [
          ["A marketplace version should start from one master that accurately represents the sellable SKU. Channel exports may change crop, cover, or duration, but they must not change garment facts."],
          ["Treat Amazon, Etsy, and other marketplaces as destination examples. AI Clothes Video does not provide native publishing integrations or guarantee that one export meets every current platform rule."],
        ],
      },
      {
        heading: "Keep every master shot tied to source evidence",
        paragraphs: [
          ["The ", { href: "/three-images-to-clothing-video", label: "three-image clothing video workflow" }, " assigns front, back, and detail roles before shot selection. Unsupported views stay unavailable even when another marketplace layout would benefit from them."],
          ["The sage cardigan shown here is a synthetic source-ready set. Its knit, neckline, buttons, front, and back are evidence; it is not a finished or approved marketplace output."],
        ],
        bullets: [
          "Use the exact sellable SKU and current production version.",
          "Keep color, trim, print, and silhouette consistent across all source images.",
          "Remove a planned shot when no source image proves it.",
        ],
      },
      {
        heading: "Choose duration by product information",
        paragraphs: [
          ["Use one 8-second shot for one focused product question. Add a second, third, or fourth shot only when each contributes another supported fact that the listing needs."],
          ["The ", { href: "/guides/choose-clothing-video-length", label: "8-, 16-, 24-, and 32-second comparison" }, " helps separate useful information from repeated motion."],
        ],
      },
      {
        heading: "Adapt aspect ratio and cover in the actual listing",
        paragraphs: [
          ["Preview the master in the real image gallery, mobile page, and any placement where the marketplace allows video. Protect the garment from platform controls, crop, and small thumbnail treatment."],
          ["Use the ", { href: "/guides/choose-clothing-video-aspect-ratio", label: "clothing video aspect-ratio guide" }, " before exporting 9:16, 1:1, or 16:9 versions. Select a cover that remains truthful at the destination size."],
        ],
      },
      {
        heading: "Check current rules and review every exported version",
        paragraphs: [
          ["Marketplace requirements can change. Verify the current documentation for file format, duration, dimensions, audio, text, moderation, and seller eligibility immediately before publication instead of relying on a permanent checklist in this article."],
          ["Run the ", { href: "/guides/review-clothing-video-before-publishing", label: "AI clothing video publishing checklist" }, " on every exported version from start to finish. A valid master can still be damaged by a later crop, compression, cover, or channel edit."],
        ],
      },
    ],
    relatedHeading: "Prepare an accurate marketplace first version",
    ctaTitle: "Have one matched source set for a marketplace listing?",
    ctaBody: "Create an 8-second master, review its product facts, then adapt the approved result to the real requirements of each destination.",
    ctaLabel: "Create a marketplace-ready first version",
  },
  "zh-CN": {
    metadataTitle: "电商平台服装商品视频制作指南｜AI Clothes Video",
    title: "如何为电商平台准备服装商品视频？",
    description: "用三张同款图片制作商品事实准确的服装视频母版，再按各电商平台当前要求适配时长、画幅、封面和导出版本。",
    eyebrow: "卖家指南 · 电商平台视频",
    directAnswer: "先制作一条商品事实准确的母版，再根据每个平台的真实商品列表位置和当前规则进行适配。渠道适配不能增加源图片从未证明的视角、细节或商品陈述。",
    imageAlt: "为干净电商动效准备的鼠尾草绿罗纹针织开衫合成正面商品图",
    imageCaption: "这件针织开衫是合成 source-ready 素材，不是客户案例或完成的电商平台视频。可见针织纹理、领口、纽扣和版型构成其商品证据。",
    parentLabel: "了解三图素材组如何定义视频母版",
    sections: [
      {
        heading: "先制作准确母版，再适配不同渠道",
        paragraphs: [
          ["电商平台版本应从一条准确代表在售 SKU 的母版开始。不同渠道可以改变裁切、封面或时长，但不能改变服装商品事实。"],
          ["Amazon、Etsy 和其他平台只是发布目的地示例。AI Clothes Video 不提供原生发布集成，也不保证一个导出文件符合所有平台的当前规则。"],
        ],
      },
      {
        heading: "让母版中的每个镜头都对应素材证据",
        paragraphs: [
          ["", { href: "/three-images-to-clothing-video", label: "三张服装图生成视频流程" }, "会在选择镜头前分配正面、背面和细节角色。即使另一个平台版式需要某个视角，没有素材支持时也不能开放。"],
          ["这里展示的鼠尾草绿针织开衫是合成 source-ready 素材。其针织纹理、领口、纽扣、正面和背面属于证据，但它不是完成或通过复核的电商平台成片。"],
        ],
        bullets: [
          "使用准确在售 SKU 和当前生产版本。",
          "保持所有源图的颜色、辅料、印花和版型一致。",
          "没有任何图片能证明时，删除计划镜头。",
        ],
      },
      {
        heading: "根据商品信息选择时长",
        paragraphs: [
          ["一个 8 秒镜头只回答一个聚焦商品问题。只有第二、第三或第四个镜头能增加商品列表需要的另一项有依据事实时，才继续增加。"],
          ["通过", { href: "/guides/choose-clothing-video-length", label: "8、16、24 与 32 秒结构对比" }, "区分有效信息和重复运动。"],
        ],
      },
      {
        heading: "在真实商品列表中适配画幅和封面",
        paragraphs: [
          ["在真实图片图库、移动页面和平台允许视频的其他位置预览母版，避免平台控件、裁切和小尺寸缩略图遮挡服装。"],
          ["导出 9:16、1:1 或 16:9 前参考", { href: "/guides/choose-clothing-video-aspect-ratio", label: "服装视频画幅选择指南" }, "，并选择在目标尺寸下仍真实的封面。"],
        ],
      },
      {
        heading: "核对当前规则并完整复核每个导出版本",
        paragraphs: [
          ["电商平台要求会变化。发布前应实时查看文件格式、时长、尺寸、音频、文字、审核和卖家资格要求，不要依赖本文保存一套永久参数。"],
          ["对每个导出版本从头到尾执行", { href: "/guides/review-clothing-video-before-publishing", label: "AI 服装视频发布检查清单" }, "。正确母版仍可能被后续裁切、压缩、封面或渠道编辑破坏。"],
        ],
      },
    ],
    relatedHeading: "继续准备准确的电商平台首版",
    ctaTitle: "已经有一个电商商品列表的同款素材组了吗？",
    ctaBody: "先生成 8 秒母版并核对商品事实，再把通过复核的结果适配到每个目的地的真实要求。",
    ctaLabel: "生成电商平台首版视频",
  },
},
```

- [ ] **Step 4: 运行内容目录测试**

Run:

```powershell
pnpm vitest run src/lib/guides/catalog.test.ts
```

Expected: PASS，3 个测试组全部通过，目录总数为 16，每篇双语正文至少 4 节且商业路径完整。

### Task 4: 注册 sitemap 并完成页面发现

**Files:**
- Modify: `src/lib/seo/site.ts`
- Test: `src/app/sitemap.test.ts`
- Test: `src/app/guides/guides.test.tsx`
- Test: `src/app/three-images-to-clothing-video/page.test.tsx`

- [ ] **Step 1: 新增英文 SEO 页面记录**

在现有 Shopify 英文指南记录后加入：

```ts
{
  path: "/guides/ai-clothing-video-for-tiktok-reels",
  locale: "en",
  alternatePath: "/zh/guides/ai-clothing-video-for-tiktok-reels",
  lastModified: "2026-08-28",
  changeFrequency: "monthly",
  priority: 0.7,
},
{
  path: "/guides/clothing-product-launch-video-from-photos",
  locale: "en",
  alternatePath: "/zh/guides/clothing-product-launch-video-from-photos",
  lastModified: "2026-08-28",
  changeFrequency: "monthly",
  priority: 0.7,
},
{
  path: "/guides/clothing-product-video-for-marketplaces",
  locale: "en",
  alternatePath: "/zh/guides/clothing-product-video-for-marketplaces",
  lastModified: "2026-08-28",
  changeFrequency: "monthly",
  priority: 0.7,
},
```

- [ ] **Step 2: 新增中文 SEO 页面记录**

在现有 Shopify 中文指南记录后加入：

```ts
{
  path: "/zh/guides/ai-clothing-video-for-tiktok-reels",
  locale: "zh-CN",
  alternatePath: "/guides/ai-clothing-video-for-tiktok-reels",
  lastModified: "2026-08-28",
  changeFrequency: "monthly",
  priority: 0.7,
},
{
  path: "/zh/guides/clothing-product-launch-video-from-photos",
  locale: "zh-CN",
  alternatePath: "/guides/clothing-product-launch-video-from-photos",
  lastModified: "2026-08-28",
  changeFrequency: "monthly",
  priority: 0.7,
},
{
  path: "/zh/guides/clothing-product-video-for-marketplaces",
  locale: "zh-CN",
  alternatePath: "/guides/clothing-product-video-for-marketplaces",
  lastModified: "2026-08-28",
  changeFrequency: "monthly",
  priority: 0.7,
},
```

- [ ] **Step 3: 运行四个聚焦测试文件**

Run:

```powershell
pnpm vitest run src/lib/guides/catalog.test.ts src/app/guides/guides.test.tsx src/app/three-images-to-clothing-video/page.test.tsx src/app/sitemap.test.ts
```

Expected: 4 个测试文件全部 PASS。指南索引与三图专题页自动发现 16 篇文章，静态参数包含 3 个新 slug，sitemap 包含 6 个新 URL。

### Task 5: 同步 Content Brief 与发布清单

**Files:**
- Modify: `docs/seo/INTERNAL_LINK_CONTENT_PACK_2026-08-03.md`
- Reference: `docs/superpowers/specs/2026-08-28-three-channel-internal-link-content-design.md`

- [ ] **Step 1: 更新全局数量与内容树**

执行以下精确更新：

```text
最近更新：2026-08-28
13 组双语文章 -> 16 组双语文章
28 个双语索引/文章 URL -> 34 个双语索引/文章 URL
三图专题页的 13 篇文章回链 -> 16 篇文章回链
发布验收清单全部 13 篇 -> 全部 16 篇
```

在英文与中文内容树的 Shopify 指南后加入三条对应 slug；保持最后一条使用 `└──`，其余使用 `├──`。

- [ ] **Step 2: 写入三份完整 Content Brief**

把设计规格第 4.1、4.2、4.3 节的每个字段写入内容包，编号为 `4.14`、`4.15`、`4.16`。每份 Brief 后加入本计划定义的双语 SEO Title 和与 `catalog.ts` 完全一致的 Meta Description；不得缩写 Related pages、CTA、Unique value、Reader stage、Required assets 或 Status。

- [ ] **Step 3: 检查内容包没有旧计数或虚假状态**

Run:

```powershell
rg -n "13 组|13 篇|28 个|4\.14|4\.15|4\.16|16 组|16 篇|34 个" docs/seo/INTERNAL_LINK_CONTENT_PACK_2026-08-03.md
```

Expected: 不再出现旧的 13 组、13 篇或 28 个指南计数；3 份新 Brief 和所有新计数均可定位。状态只能写“代码已实现，待部署发布”，不得写“已上线”或“已收录”。

### Task 6: 最终验证与范围审计

**Files:**
- Verify all modified files from Tasks 1-5
- Preserve: `docs/marketing/`

- [ ] **Step 1: 运行聚焦测试**

Run:

```powershell
pnpm vitest run src/lib/guides/catalog.test.ts src/app/guides/guides.test.tsx src/app/three-images-to-clothing-video/page.test.tsx src/app/sitemap.test.ts
```

Expected: 4 个文件全部 PASS，0 failed。

- [ ] **Step 2: 运行定向 ESLint**

Run:

```powershell
pnpm exec eslint src/lib/guides/catalog.ts src/lib/guides/catalog.test.ts src/lib/seo/site.ts src/app/guides/guides.test.tsx src/app/three-images-to-clothing-video/page.test.tsx src/app/sitemap.test.ts
```

Expected: exit code 0，无 error。

- [ ] **Step 3: 运行类型检查**

Run:

```powershell
pnpm typecheck
```

Expected: exit code 0。

- [ ] **Step 4: 串行运行完整测试套件**

Run:

```powershell
pnpm exec vitest run --maxWorkers=1 --fileParallelism=false
```

Expected: 258 个或更多测试文件全部通过；测试数应高于当前 1358，0 failed。现有 jsdom navigation 提示不是失败，但最终报告必须如实说明。

- [ ] **Step 5: 检查差异与未授权范围**

Run:

```powershell
git diff --check
git status --short
git diff --stat
rg -n "guaranteed|guarantee traffic|conversion uplift|100%|native integration" src/lib/guides/catalog.ts
```

Expected:

- `git diff --check` exit code 0。
- `docs/marketing/` 仍保持用户原状态，未出现在本批 diff。
- 首页、工作台、数据库、支付、鉴权和 Provider 生产文件没有新增本批差异。
- 禁止承诺扫描无结果；如果正文为了否定声明而出现相关词，人工确认上下文明确是否定而非宣传。

- [ ] **Step 6: 交付但不提交**

最终说明必须包含：3 组双语文章、6 个 URL、16 篇总量、测试证据、未部署边界，以及未执行 commit/push/deploy。不得执行 `git add`、`git commit` 或 `git push`。
