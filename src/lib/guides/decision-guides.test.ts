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
