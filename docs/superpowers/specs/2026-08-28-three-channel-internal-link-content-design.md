# 三类商业场景内链内容设计

日期：2026-08-28
状态：用户已确认书面规格，待实施
关联文档：[PRD](../../PRD.md)、[内链内容包](../../seo/INTERNAL_LINK_CONTENT_PACK_2026-08-03.md)、[三图专题页](../../../src/app/three-images-to-clothing-video/page.tsx)、[指南内容源](../../../src/lib/guides/catalog.ts)

## 1. 背景

项目当前以“三张同款服装图生成更稳定、更可控的商品视频”为核心商业方向。首页承接 AI 服装视频生成工具意图，`/three-images-to-clothing-video` 承接三图生成主题，现有 13 组双语指南覆盖素材准备、时长、画幅、分镜、质检和 Shopify 商品页场景。

下一批内容需要补齐三个仍有独立决策意图的商业场景：

- TikTok / Instagram Reels 社媒测款。
- 独立站新品上架。
- Amazon、Etsy 等在线电商平台商品列表。

三个场景不能合并成一篇“使用场景大全”。社媒内容解决信息流展示，独立站新品内容解决 SKU 上线流程，平台商品列表内容解决跨渠道适配。拆成三篇可以避免标题泛化，并为每个场景建立清晰的父链、同层链接和试用路径。

## 2. 目标与非目标

### 2.1 目标

- 新增 3 组英文优先、中文本地化的 Long-tail Support 指南，共 6 个公开 URL。
- 每篇承接一个独立商业场景，并自然链接到三图专题页、至少 2 篇相关指南和试用工作台。
- 保持“一组同款素材只支持有证据的镜头”这一产品边界。
- 使用现有可追溯演示素材，不虚构客户案例、平台合作、播放量、转化率或销售效果。
- 接入指南索引、三图专题页、静态路由、canonical、hreflang 和 sitemap。

### 2.2 非目标

- 不修改首页定位、导航结构或工作台功能。
- 不新增 Shopify、TikTok、Instagram、Amazon 或 Etsy API 集成。
- 不写死第三方平台可能变化的视频尺寸、时长、编码或审核规则。
- 不承诺视频一定稳定、一定通过平台审核或一定提高转化率。
- 不新增图片或视频生成任务；本批内容只复用仓库已有素材。
- 不在本批恢复上一轮暂缓的“颜色变体”主题。

## 3. 内容架构

```text
/three-images-to-clothing-video
├── /guides/ai-clothing-video-for-tiktok-reels
├── /guides/clothing-product-launch-video-from-photos
└── /guides/clothing-product-video-for-marketplaces

/zh/three-images-to-clothing-video
├── /zh/guides/ai-clothing-video-for-tiktok-reels
├── /zh/guides/clothing-product-launch-video-from-photos
└── /zh/guides/clothing-product-video-for-marketplaces
```

实现后指南总量从 13 组增加到 16 组。指南索引与文章 URL 从 28 个增加到 34 个双语公开 URL。首页仍把流量导向三图专题页和工作台，不直接承担三个新增长尾词。

## 4. Content Brief

### 4.1 TikTok / Instagram Reels 服装视频

- Target layer: Long-tail Support
- Primary keyword: AI clothing video for TikTok and Instagram Reels
- Localized keyword: TikTok 和 Reels 服装商品图生成视频
- Search intent: Tool / Decision
- Target URL slug: `/guides/ai-clothing-video-for-tiktok-reels`
- Localized URL: `/zh/guides/ai-clothing-video-for-tiktok-reels`
- Parent page: `/three-images-to-clothing-video`；中文 `/zh/three-images-to-clothing-video`
- Related pages: `/guides/choose-clothing-video-aspect-ratio`、`/guides/choose-clothing-video-length`、`/guides/choose-background-for-clothing-video`
- CTA target: `/workspace?mode=trial&preset=minimal_studio`；中文使用本地化路径
- Unique value: 按“开场阶段保持商品可识别、一个镜头回答一个问题、9:16 构图检查、8 秒低风险首测、真实发布位置复核”的顺序组织，不把社媒视频写成大动作或剧情广告教程。
- Reader stage: Consideration / Decision
- Required assets: `/demo/cases/burgundy-midi-dress/virtual-try-on-homepage-8s-poster.webp`
- Status: Ready for implementation

拟定英文标题：`How to create an AI clothing video for TikTok and Instagram Reels`

拟定中文标题：`如何用三张服装图制作 TikTok 和 Reels 短视频？`

正文至少覆盖：

1. 社媒视频首先要让商品可识别，而不是追求大动作。
2. 三张同款素材如何限制可用镜头。
3. 为什么先用 8 秒验证一个信息任务。
4. 9:16、安全区域和真实信息流预览。
5. 无场景图时不得制造强场景；无模特视角时不得生成转身。
6. 发布前核对商品事实、裁切、封面和平台当前要求。

### 4.2 独立站新品上架视频

- Target layer: Long-tail Support
- Primary keyword: clothing product launch video from photos
- Localized keyword: 服装新品商品图生成上架视频
- Search intent: How-to / Decision
- Target URL slug: `/guides/clothing-product-launch-video-from-photos`
- Localized URL: `/zh/guides/clothing-product-launch-video-from-photos`
- Parent page: `/three-images-to-clothing-video`；中文 `/zh/three-images-to-clothing-video`
- Related pages: `/guides/check-clothing-images-match`、`/guides/plan-clothing-video-shots`、`/guides/when-to-reshoot-clothing-photos`
- CTA target: `/workspace?mode=trial&preset=minimal_studio`；中文使用本地化路径
- Unique value: 把新品上架拆成“确认在售版本、核对三图、定义首个买家问题、生成 8 秒首版、核对后再扩展”五步，避免在商品事实尚未冻结时批量生成视频。
- Reader stage: Consideration / Decision
- Required assets: `/demo/cases/structured-blazer/front.webp`
- Status: Ready for implementation

拟定英文标题：`How to create a clothing product launch video from photos`

拟定中文标题：`如何用商品图制作服装新品上架视频？`

正文至少覆盖：

1. 视频制作必须晚于 SKU、色号、辅料和生产版本确认。
2. 正面、背面和细节图的最小上架素材组。
3. 技术问题可重新导出，商品事实缺失则必须补拍。
4. 用买家问题规划首个 8 秒镜头。
5. 首版通过核对后，才扩展时长或复制到其他渠道。
6. 上线清单包含商品一致性、版权授权、裁切、封面和实际页面预览。

### 4.3 电商平台商品列表视频

- Target layer: Long-tail Support
- Primary keyword: clothing product video for online marketplaces
- Localized keyword: 电商平台服装商品视频制作
- Search intent: Tool / Comparison / Decision
- Target URL slug: `/guides/clothing-product-video-for-marketplaces`
- Localized URL: `/zh/guides/clothing-product-video-for-marketplaces`
- Parent page: `/three-images-to-clothing-video`；中文 `/zh/three-images-to-clothing-video`
- Related pages: `/guides/choose-clothing-video-aspect-ratio`、`/guides/choose-clothing-video-length`、`/guides/review-clothing-video-before-publishing`
- CTA target: `/workspace?mode=trial&preset=minimal_studio`；中文使用本地化路径
- Unique value: 提供“一个商品事实准确的母版 + 每个平台按当前规则重新预览和导出”的方法，明确 Amazon、Etsy 等平台只是使用场景示例，不暗示集成或永久规格。
- Reader stage: Consideration / Decision
- Required assets: `/demo/cases/knit-cardigan/front.webp`
- Status: Ready for implementation

拟定英文标题：`How to prepare a clothing product video for online marketplaces`

拟定中文标题：`如何为电商平台准备服装商品视频？`

正文至少覆盖：

1. 先制作商品事实准确的母版，再适配渠道。
2. 母版只能展示源图有证据的正面、背面和细节。
3. 按商品信息任务选择 8、16、24 或 32 秒，不默认追求更长。
4. 按实际商品列表位置选择画幅和封面。
5. 发布前实时核对目标平台规则，不在文章中保存易过时的硬编码规格。
6. 每个平台版本都重新核对商品准确性和完整播放效果。

## 5. 内链与锚文本

每篇必须包含以下三类路径：

- Upward：链接三图专题页，说明为什么三张同款图片决定镜头边界。
- Lateral：链接 2 个 `relatedSlugs` 对应页面，并在正文中按上下文链接第 3 个相关页面。
- Conversion：最终 CTA 指向 8 秒极简棚拍试用工作台。

锚文本混合使用：

- 精确或部分匹配：`three-image clothing video workflow`、`三张服装图生成视频流程`。
- 场景锚文本：`prepare a product-page version`、`检查社媒竖屏构图`。
- 决策锚文本：`choose the first useful video length`、`发布前核对完整视频`。
- 行动锚文本：`create an 8-second trial`、`生成 8 秒首版`。

不得使用 `click here`、`点击这里`，也不得让所有链接只指向首页。

## 6. 内容与素材边界

- 三篇都必须明确：三张图属于同一 SKU，且商品事实彼此一致。
- “更稳定、更可控”必须归因于素材角色、镜头权限和生成后核对，不能写成模型结果保证。
- TikTok / Reels 页面不得声称接入平台、自动发布、保证流量或自动符合审核规则。
- 新品上架页面不得把 `source-ready` 演示素材描述为已经生成或通过质检的视频案例。
- 电商平台页面不得写死 Amazon、Etsy 或其他平台的当前视频规格；只能要求发布前查看平台最新规则。
- `structured-blazer` 和 `knit-cardigan` 只能描述为合成、可追溯、source-ready 素材，不得称为客户案例。
- 现有深酒红连衣裙仅公开已通过人工复核的 8 秒片段；不得重新宣传未通过预期的 24 秒版本。

## 7. 实现范围

### 7.1 内容目录

修改 `src/lib/guides/catalog.ts`：

- 在 `guideSlugs` 中新增 3 个 slug。
- 新增 3 个完整 `GuideArticle` 记录，每个包含英文和中文正文。
- 每个正文至少 4 个章节，并包含父链、正文同层链接、2 个 `relatedSlugs` 和 CTA。
- 复用现有 `GuideArticle` 数据结构，不新增渲染组件或字段。

### 7.2 SEO 注册

修改 `src/lib/seo/site.ts`：

- 新增 6 个公开页面记录。
- 英文与中文互为 alternate。
- `lastModified` 使用实际实现日期。
- 保持 `monthly` 和 `priority: 0.7` 的现有指南约定。

### 7.3 内容规划文档

更新 `docs/seo/INTERNAL_LINK_CONTENT_PACK_2026-08-03.md`：

- 最近更新日期。
- 内容树、文章总数和公开指南 URL 数量。
- 新增 3 份 Content Brief、双语 SEO Title 和 Meta Description。
- 发布验收清单从 13 篇更新为 16 篇。

### 7.4 不变范围

- 首页不改。
- 三图专题页主体文案和布局不改；它通过 `guideSlugs` 自动发现新增文章。
- `/guides` 与 `/zh/guides` 索引布局不改；它们通过内容目录自动渲染。
- 工作台、生成链路、支付、鉴权、数据库和 Provider 配置不改。

## 8. 测试设计

采用 focused TDD：

1. 先把内容目录预期从 13 篇改为 16 篇，并加入 3 个新 slug，观察测试因内容缺失而失败。
2. 为每篇增加商业路径断言：父页、2 个同层页面、CTA、双语标题和禁止营销承诺。
3. 更新指南索引与三图专题页测试，验证 3 个英文和 3 个中文链接均可发现。
4. 更新静态参数测试，验证 3 个 slug 均被输出。
5. 更新 sitemap 测试，验证 6 个 URL、日期和双语 alternate。
6. 写入生产内容后运行聚焦测试，确认从红到绿。

最终验收：

- 定向 ESLint 覆盖所有改动的 TypeScript/TSX 文件。
- `pnpm typecheck`。
- 聚焦指南、三图专题页和 sitemap 测试。
- 单 worker 完整 Vitest 套件，避免 Windows 全量并发动态 import 的资源超时误报。
- `git diff --check`。

## 9. 发布与验证边界

本工作只建立代码和配置层面的公开页面能力，不等同于已经部署或被搜索引擎收录。部署后仍需：

- 检查 6 个新 URL 返回 HTTP 200。
- 检查 canonical、hreflang、x-default 和 sitemap 实际输出。
- 在真实桌面与移动视口检查长标题不溢出。
- 在 Search Console 中观察实际查询、点击和索引状态，再调整标题或发布顺序。
- 不从本地测试结果推断 TikTok、Instagram、Amazon、Etsy 或其他平台已接受这些视频。

## 10. 验收标准

- 3 组双语文章全部进入内容目录，总数为 16。
- 每篇都有独立搜索意图、父页面、至少 2 个相关页面和转换 CTA。
- 6 个新 URL 出现在 sitemap，并具有对称的中英文 alternate。
- 指南索引和三图专题页能发现全部 16 篇文章。
- 所有内部链接目标均为现有或本批新增的有效路由。
- 正文不包含未经验证的效率、成本、成功率、播放量或转化率承诺。
- 正文不暗示第三方平台原生集成或永久规格。
- 自动化验收通过后，工作区仍不自动 commit、push 或 deploy。
