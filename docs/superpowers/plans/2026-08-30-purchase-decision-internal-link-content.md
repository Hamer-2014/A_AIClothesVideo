# Purchase-Decision Internal-Link Content Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 新增三组英文优先双语购买决策指南，形成 AI 与传统制作、视频与图片轮播、AI 不适用条件的完整决策集群。

**Architecture:** 新内容独立放入 `src/lib/guides/decision-guides.ts`，由现有 `catalog.ts` 合并 slug 与 article registry，保持路由和渲染调用方不变。`site.ts` 继续独立注册双语公开页面，Content Brief 与发布口径同步到 SEO 内容包。

**Tech Stack:** Next.js 16 App Router、React 19、TypeScript、Vitest、Testing Library、ESLint。

---

## 工作区边界

- 当前只存在未跟踪的设计规格，不重置或覆盖。
- 不修改首页、三图专题页主体、工作台、支付、鉴权、数据库、Provider 或 worker。
- 不新增外部素材或网络研究数据。
- 不 commit、push 或 deploy；用户未授权本批 Git 交付。

## 文件映射

- Create: `src/lib/guides/decision-guides.ts`：三篇购买决策双语内容。
- Create: `src/lib/guides/decision-guides.test.ts`：模块顺序、字段和禁止承诺测试。
- Modify: `src/lib/guides/catalog.ts`：合并新模块导出。
- Modify: `src/lib/guides/catalog.test.ts`：目录总量从 16 改为 19。
- Modify: `src/app/guides/guides.test.tsx`：保护双语索引与静态参数。
- Modify: `src/app/three-images-to-clothing-video/page.test.tsx`：保护父页面发现 19 篇。
- Modify: `src/lib/seo/site.ts`：新增 6 个双语页面记录。
- Modify: `src/app/sitemap.test.ts`：保护 6 个 URL 与日期。
- Modify: `docs/seo/INTERNAL_LINK_CONTENT_PACK_2026-08-03.md`：同步 Content Brief、内容树和数量。

### Task 1: 写失败测试锁定 19 篇与 6 个新 URL

**Files:**
- Create: `src/lib/guides/decision-guides.test.ts`
- Modify: `src/lib/guides/catalog.test.ts`
- Modify: `src/app/guides/guides.test.tsx`
- Modify: `src/app/three-images-to-clothing-video/page.test.tsx`
- Modify: `src/app/sitemap.test.ts`

- [ ] **Step 1: 新建决策模块失败测试**

创建 `src/lib/guides/decision-guides.test.ts`：

```ts
import { describe, expect, it } from "vitest";

import {
  decisionGuideArticles,
  decisionGuideSlugs,
} from "./decision-guides";

describe("decision guide catalog", () => {
  it("publishes three purchase-decision guides in a stable order", () => {
    expect(decisionGuideSlugs).toEqual([
      "ai-clothing-video-vs-traditional-production",
      "clothing-product-video-vs-image-carousel",
      "when-not-to-use-ai-clothing-video",
    ]);
    expect(Object.keys(decisionGuideArticles)).toEqual(decisionGuideSlugs);
  });

  it.each([
    {
      slug: "ai-clothing-video-vs-traditional-production" as const,
      enTitle: "AI clothing video vs traditional product video production",
      zhTitle: "AI 服装视频和传统商品视频拍摄怎么选？",
      bodyLink: "/guides/review-clothing-video-before-publishing",
    },
    {
      slug: "clothing-product-video-vs-image-carousel" as const,
      enTitle: "Clothing product video vs image carousel: what should each show?",
      zhTitle: "服装商品视频和图片轮播分别应该展示什么？",
      bodyLink: "/guides/choose-clothing-video-cover-image",
    },
    {
      slug: "when-not-to-use-ai-clothing-video" as const,
      enTitle: "When should you not use AI clothing video?",
      zhTitle: "什么情况下不应该使用 AI 服装视频？",
      bodyLink: "/guides/review-clothing-video-before-publishing",
    },
  ])("keeps $slug complete and evidence-led", ({ slug, enTitle, zhTitle, bodyLink }) => {
    const guide = decisionGuideArticles[slug];
    const copy = JSON.stringify(guide);

    expect(guide.en.title).toBe(enTitle);
    expect(guide["zh-CN"].title).toBe(zhTitle);
    expect(guide.en.sections.length).toBeGreaterThanOrEqual(4);
    expect(guide["zh-CN"].sections.length).toBeGreaterThanOrEqual(4);
    expect(guide.parentHref).toBe("/three-images-to-clothing-video");
    expect(guide.relatedSlugs).toHaveLength(2);
    expect(guide.ctaHref).toBe("/workspace?mode=trial&preset=minimal_studio");
    expect(copy).toContain(bodyLink);
    expect(copy).not.toMatch(/cheaper by|faster by|conversion uplift|guaranteed|100%/i);
  });
});
```

- [ ] **Step 2: 更新主目录测试**

在 `catalog.test.ts` 的精确数组末尾加入：

```ts
"ai-clothing-video-vs-traditional-production",
"clothing-product-video-vs-image-carousel",
"when-not-to-use-ai-clothing-video",
```

把测试名改为：

```ts
it("publishes nineteen complete English-first bilingual guides", () => {
```

- [ ] **Step 3: 更新索引、父页和静态参数测试**

在 `guides.test.tsx` 的英文索引加入：

```ts
expect(screen.getByRole("link", { name: "AI clothing video vs traditional product video production" }))
  .toHaveAttribute("href", "/guides/ai-clothing-video-vs-traditional-production");
expect(screen.getByRole("link", { name: "Clothing product video vs image carousel: what should each show?" }))
  .toHaveAttribute("href", "/guides/clothing-product-video-vs-image-carousel");
expect(screen.getByRole("link", { name: "When should you not use AI clothing video?" }))
  .toHaveAttribute("href", "/guides/when-not-to-use-ai-clothing-video");
```

中文索引加入：

```ts
expect(screen.getByRole("link", { name: "AI 服装视频和传统商品视频拍摄怎么选？" }))
  .toHaveAttribute("href", "/zh/guides/ai-clothing-video-vs-traditional-production");
expect(screen.getByRole("link", { name: "服装商品视频和图片轮播分别应该展示什么？" }))
  .toHaveAttribute("href", "/zh/guides/clothing-product-video-vs-image-carousel");
expect(screen.getByRole("link", { name: "什么情况下不应该使用 AI 服装视频？" }))
  .toHaveAttribute("href", "/zh/guides/when-not-to-use-ai-clothing-video");
```

静态参数数组末尾加入：

```ts
{ slug: "ai-clothing-video-vs-traditional-production" },
{ slug: "clothing-product-video-vs-image-carousel" },
{ slug: "when-not-to-use-ai-clothing-video" },
```

在 `three-images-to-clothing-video/page.test.tsx` 添加相同双语链接断言，并把两处链接数量从 `16` 改为 `19`。

- [ ] **Step 4: 更新 sitemap 预期**

在 `expectedLastModified` 加入：

```ts
"/guides/ai-clothing-video-vs-traditional-production": "2026-08-30",
"/guides/clothing-product-video-vs-image-carousel": "2026-08-30",
"/guides/when-not-to-use-ai-clothing-video": "2026-08-30",
"/zh/guides/ai-clothing-video-vs-traditional-production": "2026-08-30",
"/zh/guides/clothing-product-video-vs-image-carousel": "2026-08-30",
"/zh/guides/when-not-to-use-ai-clothing-video": "2026-08-30",
```

- [ ] **Step 5: 运行 RED 测试**

Run:

```powershell
pnpm vitest run src/lib/guides/decision-guides.test.ts src/lib/guides/catalog.test.ts src/app/guides/guides.test.tsx src/app/three-images-to-clothing-video/page.test.tsx src/app/sitemap.test.ts
```

Expected: FAIL，原因是 `decision-guides.ts`、三个 slug、双语链接和 6 个 sitemap URL 尚不存在。先消除语法错误，直到失败只反映功能缺失。

### Task 2: 创建完整购买决策内容模块

**Files:**
- Create: `src/lib/guides/decision-guides.ts`
- Test: `src/lib/guides/decision-guides.test.ts`

- [ ] **Step 1: 创建模块与三个 slug**

文件开头写入：

```ts
export const decisionGuideSlugs = [
  "ai-clothing-video-vs-traditional-production",
  "clothing-product-video-vs-image-carousel",
  "when-not-to-use-ai-clothing-video",
] as const;

export const decisionGuideArticles = {
```

- [ ] **Step 2: 写入 AI 与传统制作对比记录**

在对象中加入：

```ts
  "ai-clothing-video-vs-traditional-production": {
    slug: "ai-clothing-video-vs-traditional-production",
    parentHref: "/three-images-to-clothing-video",
    ctaHref: "/workspace?mode=trial&preset=minimal_studio",
    relatedSlugs: ["model-mannequin-flat-lay-for-ai-video", "plan-clothing-video-shots"],
    imageSrc: "/demo/cases/burgundy-midi-dress/virtual-try-on-homepage-8s-poster.webp",
    en: {
      metadataTitle: "AI clothing video vs traditional product video production | AI Clothes Video",
      title: "AI clothing video vs traditional product video production",
      description: "Compare AI clothing video with traditional product video production by source evidence, motion complexity, product precision, scene control, repeatability, and human review responsibility.",
      eyebrow: "Decision guide · Production method",
      directAnswer: "Choose by the shot you must prove, not by a blanket claim that one method is cheaper or better. AI can test restrained, evidence-led product motion; traditional production remains the safer choice for precisely directed performance, lighting, props, and scenes.",
      imageAlt: "Poster frame from an approved 8-second front-facing clothing video workflow",
      imageCaption: "This approved 8-second workflow excerpt demonstrates one restrained AI use case. It is not a customer case or proof that AI can replace a directed production shoot.",
      parentLabel: "See the source-evidence limits of the three-image workflow",
      sections: [
        {
          heading: "Start with the shot requirement, not the production label",
          paragraphs: [
            ["No production method fits every garment, SKU, and motion request. Write down the exact view, action, scene, product fact, and approval standard before comparing AI with a traditional shoot."],
            ["The ", { href: "/three-images-to-clothing-video", label: "three-image clothing video workflow" }, " supports only views and details that matched source images can prove."],
          ],
        },
        {
          heading: "Use AI for restrained tests with traceable source evidence",
          paragraphs: [
            ["AI is most defensible when one matched source set supports a low-risk push, pan, crop, or front-facing pose. It remains generative, so every complete result still needs human comparison with the source images."],
            ["Use the ", { href: "/guides/model-mannequin-flat-lay-for-ai-video", label: "model, mannequin, and flat-lay comparison" }, " to choose source formats by visible evidence and rights."],
          ],
        },
        {
          heading: "Use traditional production when the performance must be exact",
          paragraphs: [
            ["A directed shoot is the stronger option when the garment must follow an exact continuous performance, interact with props, preserve a controlled physical scene, or meet a precision standard that cannot tolerate generative drift."],
            ["Continuous 360-degree movement, complex model choreography, exact lighting continuity, and unphotographed construction should not be inferred from a limited source set."],
          ],
        },
        {
          heading: "Use a hybrid workflow when risk differs by shot",
          paragraphs: [
            ["A hybrid plan can reserve traditional capture for high-risk hero shots and use AI to test restrained supporting versions. The ", { href: "/guides/plan-clothing-video-shots", label: "shot-list guide" }, " helps separate those responsibilities before production."],
            ["Compare total work using one scope: source preparation, reshoots, post-production, failed attempts, review, rights, and channel exports. This article does not provide universal price or time figures."],
          ],
        },
        {
          heading: "Keep final publication responsibility with the merchant",
          paragraphs: [
            ["Whichever method you choose, review the full result against the sellable SKU, rights, listing copy, and actual destination. Use the ", { href: "/guides/review-clothing-video-before-publishing", label: "publishing checklist" }, " before approving an AI, traditional, or hybrid output."],
          ],
        },
      ],
      relatedHeading: "Compare the production inputs and shot plan",
      ctaTitle: "Is one low-risk, evidence-led shot suitable for an AI test?",
      ctaBody: "Use three matched images to create an 8-second trial. Keep exact performances and unsupported scenes in a controlled production workflow.",
      ctaLabel: "Test one evidence-led AI shot",
    },
    "zh-CN": {
      metadataTitle: "AI 服装视频和传统商品视频拍摄对比｜AI Clothes Video",
      title: "AI 服装视频和传统商品视频拍摄怎么选？",
      description: "从素材证据、动作复杂度、商品精度、场景控制、可重复性和人工复核责任，对比 AI 服装视频与传统商品视频制作。",
      eyebrow: "决策指南 · 制作方式",
      directAnswer: "应根据必须证明的镜头选择，而不是笼统认定某种方式更便宜或更好。AI 适合测试克制、有素材依据的商品运动；需要精确表演、灯光、道具和场景时，传统拍摄仍然更稳妥。",
      imageAlt: "通过复核的成人正面 8 秒服装视频工作流封面帧",
      imageCaption: "这段通过复核的 8 秒工作流只展示一种克制 AI 用法，不是客户案例，也不能证明 AI 可以替代受控商品拍摄。",
      parentLabel: "查看三图流程的素材证据边界",
      sections: [
        {
          heading: "先写清镜头要求，再比较制作标签",
          paragraphs: [
            ["没有一种制作方式适合所有服装、SKU 和动作要求。比较 AI 与传统拍摄前，先写清所需视角、动作、场景、商品事实和验收标准。"],
            ["", { href: "/three-images-to-clothing-video", label: "三张服装图生成视频流程" }, "只能展示同款源图能够证明的视角和细节。"],
          ],
        },
        {
          heading: "用 AI 测试有素材依据的克制镜头",
          paragraphs: [
            ["当同款素材能够支持低风险慢推、平移、裁切或正面姿态时，AI 更容易建立可解释边界。但它仍属于生成式结果，完整成片必须由人和源图核对。"],
            ["通过", { href: "/guides/model-mannequin-flat-lay-for-ai-video", label: "真人、人台和平铺图对比" }, "按可见证据和授权选择素材形态。"],
          ],
        },
        {
          heading: "需要精确表演时选择传统制作",
          paragraphs: [
            ["当服装必须完成精确连续表演、与道具互动、保持受控物理场景，或商品精度无法容忍生成漂移时，受控拍摄更合适。"],
            ["连续 360 度、复杂模特编排、精确灯光连续性和未拍摄结构都不应由有限素材推断。"],
          ],
        },
        {
          heading: "不同镜头风险不同时使用混合流程",
          paragraphs: [
            ["混合方案可以让传统拍摄承担高风险主镜头，用 AI 测试克制的辅助版本。", { href: "/guides/plan-clothing-video-shots", label: "分镜清单指南" }, "可以在制作前拆开这些职责。"],
            ["比较总体工作量时，应使用同一口径：素材准备、补拍、后期、失败重做、人工复核、授权和渠道导出。本文不提供通用价格或时间数字。"],
          ],
        },
        {
          heading: "最终发布责任仍由商家承担",
          paragraphs: [
            ["无论选择哪种方式，都要把完整结果与在售 SKU、授权、商品文案和真实目的地核对。批准 AI、传统或混合结果前，执行", { href: "/guides/review-clothing-video-before-publishing", label: "发布检查清单" }, "。"],
          ],
        },
      ],
      relatedHeading: "继续比较制作输入与分镜计划",
      ctaTitle: "是否有一个低风险、有素材依据的镜头适合 AI 测试？",
      ctaBody: "用三张同款图片生成 8 秒试用版；精确表演和无依据场景仍应保留在受控制作流程中。",
      ctaLabel: "测试一个有证据的 AI 镜头",
    },
  },
```

- [ ] **Step 3: 写入视频与图片轮播对比记录**

```ts
  "clothing-product-video-vs-image-carousel": {
    slug: "clothing-product-video-vs-image-carousel",
    parentHref: "/three-images-to-clothing-video",
    ctaHref: "/workspace?mode=trial&preset=minimal_studio",
    relatedSlugs: ["ai-clothing-video-for-shopify-product-pages", "choose-clothing-video-aspect-ratio"],
    imageSrc: "/demo/cases/burgundy-midi-dress/front.webp",
    en: {
      metadataTitle: "Clothing product video vs image carousel | AI Clothes Video",
      title: "Clothing product video vs image carousel: what should each show?",
      description: "Compare clothing product video with an image carousel by product inspection, motion continuity, detail dwell time, mobile crop, cover, and placement. Use each medium for a distinct buyer question.",
      eyebrow: "Decision guide · Product-page media",
      directAnswer: "Keep the image carousel as the inspectable record of front, back, and detail facts. Add video only when supported motion or continuity answers a different buyer question. Video should complement, not replace, complete product images.",
      imageAlt: "Synthetic front product image of an adult burgundy midi dress",
      imageCaption: "A still product image supports deliberate inspection of the visible garment. A video can add supported motion, but it cannot replace missing source views or details.",
      parentLabel: "See how three source images define supported video motion",
      sections: [
        {
          heading: "Use images for deliberate product inspection",
          paragraphs: [
            ["A shopper can pause on a product image for as long as needed. Front, back, and detail images remain the clearest way to inspect color, construction, print placement, closures, and photographed texture."],
            ["Do not remove an essential image because a video contains a brief version of the same view."],
          ],
        },
        {
          heading: "Use video for supported motion and continuity",
          paragraphs: [
            ["Video can show how one evidenced view holds together through restrained movement or how separate supported shots form a sequence. It cannot prove a back, detail, or transition that no source image supplied."],
            ["The ", { href: "/three-images-to-clothing-video", label: "three-image workflow" }, " makes those shot permissions explicit before generation."],
          ],
        },
        {
          heading: "Assign a different buyer question to each medium",
          paragraphs: [
            ["Let images answer precise static questions and let video answer one motion or continuity question. The ", { href: "/guides/ai-clothing-video-for-shopify-product-pages", label: "Shopify product-page workflow" }, " shows how to build an 8-second first version around one focused task."],
          ],
          table: {
            headers: ["Buyer question", "Primary medium", "Reason"],
            rows: [
              ["What does the back closure look like?", "Back image", "Allows deliberate inspection"],
              ["Does the front silhouette remain readable in motion?", "Video", "Shows supported continuity"],
              ["Where is the print or hardware?", "Detail image", "Preserves exact visible position"],
            ],
          },
        },
        {
          heading: "Preview crop, cover, and placement together",
          paragraphs: [
            ["Check the actual mobile gallery, video aspect ratio, interface overlays, and loading position. Use the ", { href: "/guides/choose-clothing-video-aspect-ratio", label: "aspect-ratio guide" }, " before exporting the product-page version."],
            ["Choose a truthful video cover with the ", { href: "/guides/choose-clothing-video-cover-image", label: "cover-image checklist" }, ", but keep the full image carousel available for product inspection."],
          ],
        },
        {
          heading: "Do not choose by an unverified conversion claim",
          paragraphs: [
            ["There is no universal rule that video converts better than images. Test the media combination in the real storefront, measure actual behavior, and keep the version that communicates the product accurately."],
          ],
        },
      ],
      relatedHeading: "Plan the product-page media combination",
      ctaTitle: "Do three matched images support one useful motion question?",
      ctaBody: "Keep the full image set, then create one 8-second video that adds supported motion instead of duplicating or replacing product evidence.",
      ctaLabel: "Create a complementary 8-second video",
    },
    "zh-CN": {
      metadataTitle: "服装商品视频与图片轮播对比｜AI Clothes Video",
      title: "服装商品视频和图片轮播分别应该展示什么？",
      description: "从商品检查、运动连续性、细节停留、移动端裁切、封面和展示位置，对比服装商品视频与图片轮播，让两种媒介回答不同买家问题。",
      eyebrow: "决策指南 · 商品页媒介",
      directAnswer: "保留图片轮播，作为正面、背面和细节商品事实的可检查记录。只有素材支持的运动或连续性能够回答另一个买家问题时才增加视频。视频应补充，而不是替代完整商品图。",
      imageAlt: "成人深酒红中长连衣裙合成正面商品图",
      imageCaption: "静态商品图适合主动检查可见服装事实。视频可以补充有依据的运动，但不能替代缺失的素材视角或细节。",
      parentLabel: "了解三张源图如何限定视频运动",
      sections: [
        {
          heading: "用图片支持主动商品检查",
          paragraphs: [
            ["买家可以在商品图上停留任意时间。正面、背面和细节图仍是检查颜色、结构、印花位置、开合和已拍摄纹理的清晰方式。"],
            ["不要因为视频短暂出现同一视角就删除必要商品图。"],
          ],
        },
        {
          heading: "用视频展示有素材依据的运动和连续性",
          paragraphs: [
            ["视频可以展示一个有证据视角如何在克制运动中保持连贯，或多个受支持镜头如何形成序列。它不能证明源图从未提供的背面、细节或过渡。"],
            ["", { href: "/three-images-to-clothing-video", label: "三图生成流程" }, "会在生成前明确这些镜头权限。"],
          ],
        },
        {
          heading: "让两种媒介回答不同买家问题",
          paragraphs: [
            ["让图片回答精确静态问题，让视频回答一个运动或连续性问题。", { href: "/guides/ai-clothing-video-for-shopify-product-pages", label: "Shopify 商品页流程" }, "说明了如何围绕一个聚焦任务制作 8 秒首版。"],
          ],
          table: {
            headers: ["买家问题", "主要媒介", "原因"],
            rows: [
              ["背部开合是什么样？", "背面图", "允许主动放大检查"],
              ["正面版型在运动中是否清楚？", "视频", "展示有依据的连续性"],
              ["印花或五金位于哪里？", "细节图", "保留精确可见位置"],
            ],
          },
        },
        {
          heading: "一起检查裁切、封面和展示位置",
          paragraphs: [
            ["检查真实移动端图库、视频画幅、界面遮挡和加载位置。导出商品页版本前，参考", { href: "/guides/choose-clothing-video-aspect-ratio", label: "画幅选择指南" }, "。"],
            ["通过", { href: "/guides/choose-clothing-video-cover-image", label: "封面检查清单" }, "选择真实视频封面，同时保留完整图片轮播供买家检查。"],
          ],
        },
        {
          heading: "不要根据未经验证的转化承诺选择",
          paragraphs: [
            ["不存在视频一定比图片转化更好的通用规则。应在真实店铺测试媒介组合，观察实际行为，并保留能够准确传达商品的版本。"],
          ],
        },
      ],
      relatedHeading: "继续规划商品页媒介组合",
      ctaTitle: "三张同款图片是否支持一个有效运动问题？",
      ctaBody: "保留完整商品图，再生成一条补充有依据运动的 8 秒视频，不复制或替代商品证据。",
      ctaLabel: "生成一条补充型 8 秒视频",
    },
  },
```

- [ ] **Step 4: 写入 AI 不适用条件记录并关闭对象**

```ts
  "when-not-to-use-ai-clothing-video": {
    slug: "when-not-to-use-ai-clothing-video",
    parentHref: "/three-images-to-clothing-video",
    ctaHref: "/workspace?mode=trial&preset=minimal_studio",
    relatedSlugs: ["why-ai-clothing-videos-deform", "when-to-reshoot-clothing-photos"],
    imageSrc: "/demo/cases/structured-blazer/detail.webp",
    en: {
      metadataTitle: "When not to use AI clothing video | AI Clothes Video",
      title: "When should you not use AI clothing video?",
      description: "Use explicit stop conditions for AI clothing video: missing or conflicting evidence, exact complex performance, zero-tolerance product details, unclear rights, or no final human review.",
      eyebrow: "Decision guide · Stop conditions",
      directAnswer: "Do not use AI clothing video when the source set cannot prove the requested view, the product facts conflict, the performance must be exact, critical details cannot tolerate generative variation, rights are unclear, or nobody can complete final review.",
      imageAlt: "Synthetic lapel and button detail image of a cobalt structured blazer",
      imageCaption: "This source-ready synthetic detail can prove only the visible lapel, button, color, and construction. It is not a finished video and cannot prove unphotographed garment facts.",
      parentLabel: "Check which shots the three-image workflow can support",
      sections: [
        {
          heading: "Stop when required evidence is missing or contradictory",
          paragraphs: [
            ["A front image cannot prove a back closure, and mixed variants cannot be reconciled into one truthful SKU. If the required view is absent or the images disagree, stop generation and repair the source set first."],
            ["Use the ", { href: "/guides/when-to-reshoot-clothing-photos", label: "reshoot decision guide" }, " when a product fact is missing, covered, blurred, or unreliable."],
          ],
        },
        {
          heading: "Stop when the performance or scene must be exact",
          paragraphs: [
            ["Do not rely on limited images for precise choreography, continuous 360-degree movement, exact prop interaction, controlled physical simulation, or an unphotographed location. Choose directed production or capture the required evidence."],
          ],
        },
        {
          heading: "Stop when critical product details cannot tolerate variation",
          paragraphs: [
            ["If exact color, knit texture, logo, print registration, hardware, stitching, or regulated product information must remain unchanged, AI output should not become the only product evidence."],
            ["Read ", { href: "/guides/why-ai-clothing-videos-deform", label: "why AI clothing videos drift" }, " before deciding whether the remaining variation is acceptable."],
          ],
        },
        {
          heading: "Stop when rights or final review are unavailable",
          paragraphs: [
            ["Do not generate from material without clear copyright, likeness, and commercial-use authority. Do not publish when nobody who understands the SKU can review the full video against the source images."],
            ["The ", { href: "/guides/review-clothing-video-before-publishing", label: "publishing checklist" }, " defines the final product, crop, continuity, rights, and claim review."],
          ],
        },
        {
          heading: "Proceed only when the request passes the suitability check",
          paragraphs: [
            ["An 8-second trial is appropriate only when the images show one coherent SKU, the selected shot is low risk, the destination accepts a generative result, and final human review is available. Otherwise, reshoot, reduce scope, or use traditional production."],
          ],
        },
      ],
      relatedHeading: "Resolve the stop condition before generating",
      ctaTitle: "Does the source set pass every suitability check?",
      ctaBody: "Only then create one low-risk 8-second trial. If evidence, rights, precision, or review is missing, stop and resolve the gap first.",
      ctaLabel: "Test an eligible low-risk source set",
    },
    "zh-CN": {
      metadataTitle: "什么情况下不应使用 AI 服装视频？｜AI Clothes Video",
      title: "什么情况下不应该使用 AI 服装视频？",
      description: "用明确停止条件判断 AI 服装视频是否适用：素材缺失或冲突、精确复杂表演、关键商品细节零容错、授权不清或无法完成最终人工复核。",
      eyebrow: "决策指南 · 停止条件",
      directAnswer: "当素材无法证明所需视角、商品事实冲突、表演必须精确、关键细节无法容忍生成偏差、授权不清，或无人完成最终复核时，不应使用 AI 服装视频。",
      imageAlt: "钴蓝结构化西装合成驳领与纽扣细节图",
      imageCaption: "这张 source-ready 合成细节图只能证明可见驳领、纽扣、颜色和结构。它不是完成视频，也不能证明未拍摄的服装事实。",
      parentLabel: "检查三图流程能够支持哪些镜头",
      sections: [
        {
          heading: "必要证据缺失或冲突时停止",
          paragraphs: [
            ["正面图不能证明背部开合，不同变体也不能合并成一个真实 SKU。所需视角缺失或图片互相矛盾时，应停止生成并先修复素材组。"],
            ["商品事实缺失、被遮挡、模糊或不可靠时，使用", { href: "/guides/when-to-reshoot-clothing-photos", label: "重拍判断指南" }, "。"],
          ],
        },
        {
          heading: "表演或场景必须精确时停止",
          paragraphs: [
            ["不要用有限图片承担精确编排、连续 360 度、准确道具互动、受控物理模拟或未拍摄地点。应选择受控拍摄，或先取得所需证据。"],
          ],
        },
        {
          heading: "关键商品细节无法容忍偏差时停止",
          paragraphs: [
            ["当准确颜色、针织纹理、商标、印花套位、五金、缝线或受监管商品信息必须保持不变时，AI 成片不能成为唯一商品证据。"],
            ["决定剩余变化是否可接受前，阅读", { href: "/guides/why-ai-clothing-videos-deform", label: "AI 服装视频为什么会漂移" }, "。"],
          ],
        },
        {
          heading: "授权或最终复核缺失时停止",
          paragraphs: [
            ["没有明确版权、肖像和商业使用授权时不要生成。没有了解 SKU 的人员把完整视频与源图核对时不要发布。"],
            ["", { href: "/guides/review-clothing-video-before-publishing", label: "发布检查清单" }, "覆盖最终商品、裁切、连续性、授权和陈述核对。"],
          ],
        },
        {
          heading: "只有通过适用性检查后才继续",
          paragraphs: [
            ["只有图片描述一个一致 SKU、所选镜头风险低、目的地接受生成结果且有人完成最终复核时，才适合制作 8 秒试用版。否则应补拍、降低范围或选择传统制作。"],
          ],
        },
      ],
      relatedHeading: "生成前先解决停止条件",
      ctaTitle: "素材组是否通过全部适用性检查？",
      ctaBody: "只有全部通过后才生成低风险 8 秒试用版。证据、授权、精度或复核缺失时，应停止并先解决问题。",
      ctaLabel: "测试一组符合条件的低风险素材",
    },
  },
} as const;
```

- [ ] **Step 5: 运行模块测试**

Run:

```powershell
pnpm vitest run src/lib/guides/decision-guides.test.ts
```

Expected: 4 tests PASS，模块顺序、双语字段、链接和禁止承诺全部通过。

### Task 3: 合并主目录并完成页面发现

**Files:**
- Modify: `src/lib/guides/catalog.ts`
- Test: `src/lib/guides/catalog.test.ts`
- Test: `src/app/guides/guides.test.tsx`
- Test: `src/app/three-images-to-clothing-video/page.test.tsx`

- [ ] **Step 1: 导入决策模块**

在 `catalog.ts` 顶部加入：

```ts
import {
  decisionGuideArticles,
  decisionGuideSlugs,
} from "./decision-guides";
```

- [ ] **Step 2: 合并 slug 与 article**

在 `guideSlugs` 最后一个现有 slug 后加入：

```ts
...decisionGuideSlugs,
```

在 `guideArticles` 最后一个现有记录后、对象关闭前加入：

```ts
...decisionGuideArticles,
```

保留现有：

```ts
} as const satisfies Record<GuideSlug, GuideArticle>;
```

- [ ] **Step 3: 运行目录与页面发现测试**

Run:

```powershell
pnpm vitest run src/lib/guides/decision-guides.test.ts src/lib/guides/catalog.test.ts src/app/guides/guides.test.tsx src/app/three-images-to-clothing-video/page.test.tsx
```

Expected: 4 test files PASS，目录总量为 19，双语索引、父页和静态参数发现三个新 slug。

### Task 4: 注册 6 个 sitemap URL

**Files:**
- Modify: `src/lib/seo/site.ts`
- Test: `src/app/sitemap.test.ts`

- [ ] **Step 1: 加入英文记录**

```ts
{
  path: "/guides/ai-clothing-video-vs-traditional-production",
  locale: "en",
  alternatePath: "/zh/guides/ai-clothing-video-vs-traditional-production",
  lastModified: "2026-08-30",
  changeFrequency: "monthly",
  priority: 0.7,
},
{
  path: "/guides/clothing-product-video-vs-image-carousel",
  locale: "en",
  alternatePath: "/zh/guides/clothing-product-video-vs-image-carousel",
  lastModified: "2026-08-30",
  changeFrequency: "monthly",
  priority: 0.7,
},
{
  path: "/guides/when-not-to-use-ai-clothing-video",
  locale: "en",
  alternatePath: "/zh/guides/when-not-to-use-ai-clothing-video",
  lastModified: "2026-08-30",
  changeFrequency: "monthly",
  priority: 0.7,
},
```

- [ ] **Step 2: 加入中文记录**

```ts
{
  path: "/zh/guides/ai-clothing-video-vs-traditional-production",
  locale: "zh-CN",
  alternatePath: "/guides/ai-clothing-video-vs-traditional-production",
  lastModified: "2026-08-30",
  changeFrequency: "monthly",
  priority: 0.7,
},
{
  path: "/zh/guides/clothing-product-video-vs-image-carousel",
  locale: "zh-CN",
  alternatePath: "/guides/clothing-product-video-vs-image-carousel",
  lastModified: "2026-08-30",
  changeFrequency: "monthly",
  priority: 0.7,
},
{
  path: "/zh/guides/when-not-to-use-ai-clothing-video",
  locale: "zh-CN",
  alternatePath: "/guides/when-not-to-use-ai-clothing-video",
  lastModified: "2026-08-30",
  changeFrequency: "monthly",
  priority: 0.7,
},
```

- [ ] **Step 3: 运行 sitemap 测试**

Run:

```powershell
pnpm vitest run src/app/sitemap.test.ts
```

Expected: 3 tests PASS，58 个公开页面唯一且双语 alternate 对称。

### Task 5: 同步 Content Brief 与发布计数

**Files:**
- Modify: `docs/seo/INTERNAL_LINK_CONTENT_PACK_2026-08-03.md`
- Reference: `docs/superpowers/specs/2026-08-30-purchase-decision-internal-link-content-design.md`

- [ ] **Step 1: 更新日期、内容树和数量**

执行以下精确更新：

```text
最近更新：2026-08-30
16 组双语文章 -> 19 组双语文章
34 个双语索引/文章 URL -> 40 个双语索引/文章 URL
三图专题页的 16 篇文章回链 -> 19 篇文章回链
32 个双语文章 URL -> 38 个双语文章 URL
索引发现与父页回链的 16 篇 -> 19 篇
```

在英文与中文内容树末尾加入三条新 slug，只有最后一条使用 `└──`。

- [ ] **Step 2: 写入 4.17、4.18、4.19 Content Brief**

把设计规格第 5.1、5.2、5.3 的所有字段逐项写入内容包，并附上与 `decision-guides.ts` 完全一致的双语 SEO Title 和 Meta Description。状态写为“Ready，英文优先的双语页面已实现，待部署发布”，不得写已上线或已收录。

- [ ] **Step 3: 检查旧计数**

Run:

```powershell
rg -n "16 组|16 篇|34 个|32 个双语文章|4\.17|4\.18|4\.19|19 组|19 篇|40 个|38 个双语文章" docs/seo/INTERNAL_LINK_CONTENT_PACK_2026-08-03.md
```

Expected: 旧计数不再作为当前发布口径出现；三个 Brief 和新计数全部可定位。

### Task 6: 最终验证与范围审计

**Files:**
- Verify all files from Tasks 1-5

- [ ] **Step 1: 运行聚焦测试**

```powershell
pnpm vitest run src/lib/guides/decision-guides.test.ts src/lib/guides/catalog.test.ts src/app/guides/guides.test.tsx src/app/three-images-to-clothing-video/page.test.tsx src/app/sitemap.test.ts
```

Expected: 5 files PASS，0 failed。

- [ ] **Step 2: 运行定向 ESLint**

```powershell
pnpm exec eslint src/lib/guides/decision-guides.ts src/lib/guides/decision-guides.test.ts src/lib/guides/catalog.ts src/lib/guides/catalog.test.ts src/lib/seo/site.ts src/app/guides/guides.test.tsx src/app/three-images-to-clothing-video/page.test.tsx src/app/sitemap.test.ts
```

Expected: exit code 0。

- [ ] **Step 3: 运行类型检查**

```powershell
pnpm typecheck
```

Expected: exit code 0。

- [ ] **Step 4: 串行运行完整套件**

```powershell
pnpm exec vitest run --maxWorkers=1 --fileParallelism=false
```

Expected: 259 个或更多测试文件，1365 个或更多测试，0 failed。现有 jsdom navigation 提示不算失败，但最终报告必须说明。

- [ ] **Step 5: 检查差异与禁止承诺**

```powershell
git diff --check
git status --short
git diff --stat
rg -n "cheaper by|faster by|conversion uplift|guaranteed|100%" src/lib/guides/decision-guides.ts
```

Expected: `diff --check` 通过；禁止承诺扫描无结果；首页、工作台和后端生产文件没有差异。

- [ ] **Step 6: 交付但不提交**

最终报告包含：三组双语文章、6 个 URL、19 篇总量、38/40 URL 口径、测试证据和未部署边界。不得执行 `git add`、`git commit` 或 `git push`。
