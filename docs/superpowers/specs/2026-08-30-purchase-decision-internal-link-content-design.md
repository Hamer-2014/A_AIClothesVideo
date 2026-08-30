# 购买决策对比内链内容设计

日期：2026-08-30
状态：用户已确认书面规格，待实施
关联文档：[PRD](../../PRD.md)、[内链内容包](../../seo/INTERNAL_LINK_CONTENT_PACK_2026-08-03.md)、[三图专题页](../../../src/app/three-images-to-clothing-video/page.tsx)、[指南目录](../../../src/lib/guides/catalog.ts)

## 1. 背景

项目当前有 16 组英文优先双语指南，已经覆盖三图素材、时长、画幅、背景、质检、Shopify、TikTok / Reels、新品上架和电商平台等问题。下一批内容不再扩展渠道，而是回答购买决策阶段的三个问题：

- AI 服装视频与传统商品视频制作如何选择。
- 服装商品视频与图片轮播分别适合展示什么。
- 哪些需求不应该使用 AI 服装视频。

三篇文章共同建立一条可信的决策路径：先选择制作方式，再决定商品页媒介组合，最后用停止条件排除不适合 AI 的需求。它们不能写成“AI 一定更便宜、更快或转化更高”的营销稿，而应提供基于素材证据、动作复杂度、商品精度和人工复核责任的判断框架。

## 2. 目标与非目标

### 2.1 目标

- 新增 3 组英文优先、中文本地化的 Long-tail Support 指南，共 6 个公开 URL。
- 每篇拥有独立搜索意图、三图父页面、至少 2 个相关页面和工作台 CTA。
- 建立可验证的比较维度，不使用未经证实的价格、成本、效率、成功率或转化率数据。
- 明确静态图片仍是商品事实检查的重要媒介，AI 视频不是所有需求的默认答案。
- 接入指南索引、三图专题页、静态参数、canonical、hreflang 和 sitemap。
- 把本批新增内容放入独立模块，避免继续扩大已超过 2400 行的 `catalog.ts`。

### 2.2 非目标

- 不修改首页、三图专题页主体文案、指南渲染组件或工作台。
- 不新增传统视频拍摄、图片轮播或第三方平台功能。
- 不提供摄影公司报价、AI 与传统制作成本百分比或制作时间承诺。
- 不宣称视频优于图片、AI 优于传统拍摄，或任何方案一定提高销售表现。
- 不新增图片和视频素材；只使用仓库中已有、可追溯的合成素材与已复核 8 秒片段。
- 不自动 commit、push 或 deploy；Git 交付需要用户另行明确授权。

## 3. 内容架构

```text
/three-images-to-clothing-video
├── /guides/ai-clothing-video-vs-traditional-production
├── /guides/clothing-product-video-vs-image-carousel
└── /guides/when-not-to-use-ai-clothing-video

/zh/three-images-to-clothing-video
├── /zh/guides/ai-clothing-video-vs-traditional-production
├── /zh/guides/clothing-product-video-vs-image-carousel
└── /zh/guides/when-not-to-use-ai-clothing-video
```

实现后指南总数从 16 组增加到 19 组，文章 URL 从 32 个增加到 38 个，包含 `/guides` 和 `/zh/guides` 两个索引后共有 40 个指南 URL。

## 4. 模块边界

### 4.1 新模块

新增：

```text
src/lib/guides/decision-guides.ts
```

该模块只负责购买决策类内容，导出：

```ts
export const decisionGuideSlugs = [
  "ai-clothing-video-vs-traditional-production",
  "clothing-product-video-vs-image-carousel",
  "when-not-to-use-ai-clothing-video",
] as const;
```

`decisionGuideArticles` 使用同样三个 slug 作为 key，并以 `as const` 导出三个完整双语记录。该模块不导入 `catalog.ts`，保持零运行时依赖，也不形成类型循环；完整 `GuideArticle` 校验统一由主目录合并后的 `Record<GuideSlug, GuideArticle>` 执行。

### 4.2 主目录合并

`catalog.ts` 导入两个导出，在现有 registry 中合并：

```ts
import {
  decisionGuideArticles,
  decisionGuideSlugs,
} from "./decision-guides";
```

在现有 `guideSlugs` 数组的最后一个已发布 slug 后展开 `...decisionGuideSlugs`；在现有 `guideArticles` 对象关闭前展开 `...decisionGuideArticles`。最终 `Record<GuideSlug, GuideArticle>` 校验继续在主目录执行，因此新模块中的 slug、`relatedSlugs`、双语字段和 CTA 仍受完整联合类型约束。现有调用方继续只导入 `catalog.ts`，路由和渲染组件不感知模块拆分。

## 5. Content Brief

### 5.1 AI 服装视频 vs 传统商品视频制作

- Target layer: Long-tail Support
- Primary keyword: AI clothing video vs traditional product video production
- Localized keyword: AI 服装视频和传统商品视频拍摄怎么选
- Search intent: Comparison / Decision
- Target URL slug: `/guides/ai-clothing-video-vs-traditional-production`
- Localized URL: `/zh/guides/ai-clothing-video-vs-traditional-production`
- Parent page: `/three-images-to-clothing-video`；中文 `/zh/three-images-to-clothing-video`
- Related pages: `/guides/model-mannequin-flat-lay-for-ai-video`、`/guides/plan-clothing-video-shots`、`/guides/review-clothing-video-before-publishing`
- CTA target: `/workspace?mode=trial&preset=minimal_studio`；中文使用本地化路径
- Unique value: 用素材证据、动作复杂度、商品精度、场景控制、可重复性和人工复核责任形成决策矩阵；明确 AI、传统拍摄和混合流程各自适用边界。
- Reader stage: Consideration / Decision
- Required assets: `/demo/cases/burgundy-midi-dress/virtual-try-on-homepage-8s-poster.webp`
- Status: Ready for implementation

拟定英文标题：`AI clothing video vs traditional product video production`

拟定中文标题：`AI 服装视频和传统商品视频拍摄怎么选？`

正文至少覆盖：

1. 没有一种制作方式适合所有 SKU 和动作要求。
2. 三张同款素材适合受控、低风险商品展示，不适合精确复杂表演。
3. 传统拍摄适合需要完全指定动作、灯光、道具和现场控制的任务。
4. 混合流程可以用真实拍摄承担高风险镜头，用 AI 验证低风险版本。
5. 比较成本前必须把补拍、后期、失败重做、人工复核和授权工作纳入同一口径，但本文不提供价格数字。
6. 最终选择以商品真实性和发布责任为先，而不是以“AI 感”为先。

### 5.2 服装商品视频 vs 图片轮播

- Target layer: Long-tail Support
- Primary keyword: clothing product video vs image carousel
- Localized keyword: 服装商品视频和图片轮播怎么选
- Search intent: Comparison / Decision
- Target URL slug: `/guides/clothing-product-video-vs-image-carousel`
- Localized URL: `/zh/guides/clothing-product-video-vs-image-carousel`
- Parent page: `/three-images-to-clothing-video`；中文 `/zh/three-images-to-clothing-video`
- Related pages: `/guides/ai-clothing-video-for-shopify-product-pages`、`/guides/choose-clothing-video-aspect-ratio`、`/guides/choose-clothing-video-cover-image`
- CTA target: `/workspace?mode=trial&preset=minimal_studio`；中文使用本地化路径
- Unique value: 不讨论谁“转化更高”，而是按商品事实检查、运动连续性、细节可停留性、移动端裁切和加载位置判断图片与视频的职责，推荐组合而非替代。
- Reader stage: Consideration / Decision
- Required assets: `/demo/cases/burgundy-midi-dress/front.webp`
- Status: Ready for implementation

拟定英文标题：`Clothing product video vs image carousel: what should each show?`

拟定中文标题：`服装商品视频和图片轮播分别应该展示什么？`

正文至少覆盖：

1. 图片适合逐张检查颜色、结构、印花和静态细节。
2. 视频适合展示素材支持范围内的连续运动、版型变化和镜头关系。
3. 视频不能替代缺失的正面、背面和细节商品图。
4. 商品页先保留完整图片证据，再决定视频应补充哪个买家问题。
5. 在真实移动端商品页检查画幅、封面、加载位置和界面遮挡。
6. 不使用“视频一定提高转化率”作为选择依据。

### 5.3 什么时候不应使用 AI 服装视频

- Target layer: Long-tail Support
- Primary keyword: when not to use AI clothing video
- Localized keyword: 什么情况下不适合使用 AI 服装视频
- Search intent: Decision / Problem-solving
- Target URL slug: `/guides/when-not-to-use-ai-clothing-video`
- Localized URL: `/zh/guides/when-not-to-use-ai-clothing-video`
- Parent page: `/three-images-to-clothing-video`；中文 `/zh/three-images-to-clothing-video`
- Related pages: `/guides/why-ai-clothing-videos-deform`、`/guides/when-to-reshoot-clothing-photos`、`/guides/review-clothing-video-before-publishing`
- CTA target: `/workspace?mode=trial&preset=minimal_studio`；只有素材和需求通过适用性检查时才展示为下一步
- Unique value: 给出明确停止条件，并允许结论是“不要生成”；只有风险可控、素材充分的需求才进入 8 秒试用。
- Reader stage: Consideration / Decision
- Required assets: `/demo/cases/structured-blazer/detail.webp`
- Status: Ready for implementation

拟定英文标题：`When should you not use AI clothing video?`

拟定中文标题：`什么情况下不应该使用 AI 服装视频？`

正文至少覆盖：

1. 缺少必要视角、素材互相冲突或无法确认在售版本时停止。
2. 需要精确复杂表演、连续 360 度或未拍摄结构时选择传统制作或补拍。
3. 对关键颜色、面料纹理、商标、印花和工艺无法容忍生成偏差时，不以 AI 成片作为唯一商品证据。
4. 素材版权、肖像或商业宣传授权不清时停止。
5. 无法安排最终人工复核时，不发布生成式商品视频。
6. 只有素材完整、镜头低风险且接受人工复核时，才进入 8 秒试用。

## 6. 对比框架与内容边界

三篇共享以下比较维度，但不能复制相同段落：

| 维度 | 判断问题 |
|---|---|
| 素材证据 | 每个计划展示的视角和细节是否有真实图片支持？ |
| 动作复杂度 | 是克制商品展示，还是需要精确连续表演？ |
| 商品精度 | 对颜色、纹理、印花、商标和工艺偏差的容忍度是多少？ |
| 场景控制 | 是否需要精确灯光、道具、人物和现场关系？ |
| 复核责任 | 是否有人能把完整视频与源素材逐帧核对？ |
| 使用位置 | 商品页、图片轮播、社媒或广告分别需要回答什么问题？ |

禁止事项：

- 不写“AI 比传统拍摄便宜 X%”或“节省 X 天”。
- 不写“视频比图片转化率高”或“视频一定更适合电商”。
- 不把深酒红连衣裙 8 秒片段描述为客户案例。
- 不把钴蓝西装细节素材描述为已生成成片。
- 不让“不应使用 AI”文章为了 CTA 推翻自身停止条件。
- 不暗示工具能够生成素材中不存在的背面、纹理、模特动作或场景。

## 7. 内链与 CTA

每篇必须包含：

- Upward：链接三图专题页，解释素材角色如何决定镜头范围。
- Lateral：`relatedSlugs` 中 2 个页面作为底部相关推荐，正文自然链接第 3 个相关页面。
- Conversion：使用现有工作台 CTA；“不应使用 AI”页面必须先说明适用条件，再把 CTA 写成条件性下一步。

锚文本需要混合精确、部分匹配、决策、场景和行动类型，不使用 `click here`、`点击这里`，也不把所有链接指向首页。

## 8. SEO 注册与发现

修改 `src/lib/seo/site.ts`：

- 新增 6 个公开页面记录。
- 英文与中文互为 alternate。
- `lastModified` 使用实际实现日期。
- 沿用指南 `monthly` 和 `priority: 0.7`。

现有 `/guides`、`/zh/guides`、三图专题页和动态文章路由继续由 `guideSlugs` 自动发现新内容，不修改页面布局。

## 9. 测试设计

采用 focused TDD：

1. 先把目录预期从 16 篇改为 19 篇，并加入 3 个 slug，观察目录测试失败。
2. 增加三篇双语标题、父链、2 个 `relatedSlugs`、正文第 3 链接、CTA 和禁止承诺测试。
3. 增加 `decision-guides.ts` 模块导出测试，确认主目录合并后仍保持稳定顺序。
4. 更新指南索引、三图专题页和静态参数测试，验证 3 个英文与 3 个中文 URL 可发现。
5. 更新 sitemap 测试，验证 6 个 URL 和对称 alternate。
6. 完成内容后运行聚焦测试从红到绿。

最终验收：

- 定向 ESLint。
- `pnpm typecheck`。
- 聚焦指南与 sitemap 测试。
- `pnpm exec vitest run --maxWorkers=1 --fileParallelism=false`。
- `git diff --check` 和范围审计。

## 10. 内容规划文档

更新 `docs/seo/INTERNAL_LINK_CONTENT_PACK_2026-08-03.md`：

- 最近更新日期。
- 内容树从 16 篇增加到 19 篇。
- 文章 URL 从 32 增加到 38；含两个索引的指南 URL 从 34 增加到 40。
- 新增 4.17、4.18、4.19 三份 Content Brief。
- 发布验收数量同步为 19 篇和 38 个文章 URL。

## 11. 发布与外部验证边界

本地代码和测试只能证明页面、链接与 metadata 准备完成，不证明：

- 页面已经部署或被搜索引擎收录。
- 关键词存在已验证搜索量。
- AI 或传统制作具有固定成本和效率优势。
- 视频或图片轮播具有确定转化率优势。

部署后应检查 6 个 URL、canonical、hreflang、sitemap、移动端长标题与真实素材显示，并用 Search Console 的实际查询数据决定后续标题调整。

## 12. 验收标准

- 三组双语决策文章进入主目录，总量为 19。
- 新内容位于 `decision-guides.ts`，`catalog.ts` 只负责合并与统一导出。
- 每篇具有独立意图、父页面、至少 2 个相关页面、正文第 3 链接和条件适当的 CTA。
- 6 个新 URL 出现在 sitemap，并具有对称的中英文 alternate。
- 指南索引与三图专题页发现全部 19 篇。
- 正文没有未经验证的价格、成本、效率、成功率或转化率承诺。
- “不应使用 AI”文章保留明确停止条件，不把所有需求强行导向生成。
- 自动化验证通过后仍不自动 commit、push 或 deploy。
