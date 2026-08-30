import { describe, expect, it } from "vitest";

import { guideArticles, guideSlugs } from "./catalog";

describe("guide catalog", () => {
  it("publishes nineteen complete English-first bilingual guides", () => {
    expect(guideSlugs).toEqual([
      "clothing-video-without-back-image",
      "choose-clothing-video-length",
      "why-ai-clothing-videos-deform",
      "check-clothing-images-match",
      "model-mannequin-flat-lay-for-ai-video",
      "plan-clothing-video-shots",
      "how-to-photograph-clothing-details",
      "choose-clothing-video-aspect-ratio",
      "review-clothing-video-before-publishing",
      "choose-background-for-clothing-video",
      "choose-clothing-video-cover-image",
      "when-to-reshoot-clothing-photos",
      "ai-clothing-video-for-shopify-product-pages",
      "ai-clothing-video-for-tiktok-reels",
      "clothing-product-launch-video-from-photos",
      "clothing-product-video-for-marketplaces",
      "ai-clothing-video-vs-traditional-production",
      "clothing-product-video-vs-image-carousel",
      "when-not-to-use-ai-clothing-video",
    ]);

    for (const slug of guideSlugs) {
      const guide = guideArticles[slug];

      expect(guide.en.title).toBeTruthy();
      expect(guide.en.description).toBeTruthy();
      expect(guide.en.sections.length).toBeGreaterThanOrEqual(4);
      expect(guide["zh-CN"].title).toBeTruthy();
      expect(guide["zh-CN"].description).toBeTruthy();
      expect(guide["zh-CN"].sections.length).toBeGreaterThanOrEqual(4);
    }
  });

  it("gives every article a parent, conversion target, and two distinct peers", () => {
    for (const slug of guideSlugs) {
      const guide = guideArticles[slug];

      expect(guide.parentHref).toBe("/three-images-to-clothing-video");
      expect(guide.ctaHref).toBe(
        "/workspace?mode=trial&preset=minimal_studio",
      );
      expect(guide.relatedSlugs).toHaveLength(2);
      expect(new Set(guide.relatedSlugs).size).toBe(2);
      expect(guide.relatedSlugs).not.toContain(slug);
      expect(guide.relatedSlugs.every((peer) => guideSlugs.includes(peer)))
        .toBe(true);
    }
  });

  it("gives the Shopify decision guide a commercial path without unsupported claims", () => {
    const guide = guideArticles["ai-clothing-video-for-shopify-product-pages"];
    const englishCopy = JSON.stringify(guide.en);

    expect(guide.en.title).toBe(
      "How to create a clothing product video for a Shopify product page",
    );
    expect(guide["zh-CN"].title).toBe(
      "如何用三张服装图制作 Shopify 商品页视频？",
    );
    expect(englishCopy).toContain("/three-images-to-clothing-video");
    expect(englishCopy).toContain("/guides/choose-clothing-video-length");
    expect(englishCopy).not.toMatch(/guarantee|conversion rate|100%/i);
  });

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
});
