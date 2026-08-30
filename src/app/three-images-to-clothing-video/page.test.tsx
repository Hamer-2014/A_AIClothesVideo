// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import ThreeImagesLandingPage from "./page";

const mocks = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  getRequestLocale: vi.fn(),
  recordFunnelEventSafely: vi.fn(),
}));

vi.mock("@/lib/auth/server", () => ({
  getServerSession: mocks.getServerSession,
}));

vi.mock("@/server/analytics/funnel-events", () => ({
  recordFunnelEventSafely: mocks.recordFunnelEventSafely,
}));

vi.mock("@/lib/i18n/server", () => ({
  getRequestLocale: mocks.getRequestLocale,
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/three-images-to-clothing-video",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/components/dashboard/sign-out-button", () => ({
  SignOutButton: () => <button type="button">退出登录</button>,
}));

describe("ThreeImagesLandingPage", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("explains the three-image protocol, shot permissions, and real evidence in English", async () => {
    mocks.getServerSession.mockResolvedValue(null);
    mocks.getRequestLocale.mockResolvedValue("en");

    const { container } = render(await ThreeImagesLandingPage());

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Turn three matched clothing images into a more controllable product video.",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Front product image + back image + detail image")).toBeInTheDocument();
    expect(screen.getByText("Product rotation (Paid Beta)")).toBeInTheDocument();
    expect(screen.getByText("Model turn (Paid Beta)")).toBeInTheDocument();
    expect(screen.getByText(/Prompts cannot override these permissions/i)).toBeInTheDocument();
    expect(
      screen.getByText(/You must still confirm that the detail image matches the same garment/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/This is a real workflow result/i)).toBeInTheDocument();
    const guides = screen.getByRole("navigation", { name: "Practical guides" });
    expect(within(guides).getByRole("link", { name: "Can you make a clothing video without a back image?" }))
      .toHaveAttribute("href", "/guides/clothing-video-without-back-image");
    expect(within(guides).getByRole("link", { name: "Should a clothing product video be 8, 16, 24, or 32 seconds?" }))
      .toHaveAttribute("href", "/guides/choose-clothing-video-length");
    expect(within(guides).getByRole("link", { name: "Why do AI clothing videos deform or drift?" }))
      .toHaveAttribute("href", "/guides/why-ai-clothing-videos-deform");
    expect(within(guides).getByRole("link", { name: "How do you check whether clothing images show the same SKU?" }))
      .toHaveAttribute("href", "/guides/check-clothing-images-match");
    expect(within(guides).getByRole("link", { name: "How to photograph clothing details for AI video" }))
      .toHaveAttribute("href", "/guides/how-to-photograph-clothing-details");
    expect(within(guides).getByRole("link", { name: "White background or lifestyle scene: which works for a clothing video?" }))
      .toHaveAttribute("href", "/guides/choose-background-for-clothing-video");
    expect(within(guides).getByRole("link", { name: "How to choose a cover image for a clothing product video" }))
      .toHaveAttribute("href", "/guides/choose-clothing-video-cover-image");
    expect(within(guides).getByRole("link", { name: "When should you reshoot clothing photos before making an AI video?" }))
      .toHaveAttribute("href", "/guides/when-to-reshoot-clothing-photos");
    expect(within(guides).getByRole("link", { name: "How to create a clothing product video for a Shopify product page" }))
      .toHaveAttribute("href", "/guides/ai-clothing-video-for-shopify-product-pages");
    expect(within(guides).getByRole("link", { name: "How to create an AI clothing video for TikTok and Instagram Reels" }))
      .toHaveAttribute("href", "/guides/ai-clothing-video-for-tiktok-reels");
    expect(within(guides).getByRole("link", { name: "How to create a clothing product launch video from photos" }))
      .toHaveAttribute("href", "/guides/clothing-product-launch-video-from-photos");
    expect(within(guides).getByRole("link", { name: "How to prepare a clothing product video for online marketplaces" }))
      .toHaveAttribute("href", "/guides/clothing-product-video-for-marketplaces");
    expect(within(guides).getByRole("link", { name: "AI clothing video vs traditional product video production" }))
      .toHaveAttribute("href", "/guides/ai-clothing-video-vs-traditional-production");
    expect(within(guides).getByRole("link", { name: "Clothing product video vs image carousel: what should each show?" }))
      .toHaveAttribute("href", "/guides/clothing-product-video-vs-image-carousel");
    expect(within(guides).getByRole("link", { name: "When should you not use AI clothing video?" }))
      .toHaveAttribute("href", "/guides/when-not-to-use-ai-clothing-video");
    expect(within(guides).getAllByRole("link")).toHaveLength(19);
    expect(container.textContent).not.toMatch(/100%|zero hallucination|any three images/i);
  });

  it("keeps the Chinese protocol page and localized trial destination", async () => {
    mocks.getServerSession.mockResolvedValue(null);
    mocks.getRequestLocale.mockResolvedValue("zh-CN");

    render(await ThreeImagesLandingPage());

    expect(screen.getByRole("heading", { level: 1, name: "用三张同款服装图，生成更稳定、更可控的商品视频" }))
      .toBeInTheDocument();
    expect(screen.getByText("商品旋转（付费 Beta）")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "用三张图开始生成" })[0]).toHaveAttribute(
      "href",
      "/zh/workspace?mode=trial&preset=minimal_studio",
    );
    const guides = screen.getByRole("navigation", { name: "实用指南" });
    expect(within(guides).getByRole("link", { name: "没有背面图可以生成服装视频吗？" }))
      .toHaveAttribute("href", "/zh/guides/clothing-video-without-back-image");
    expect(within(guides).getByRole("link", { name: "服装商品视频做 8 秒、16 秒、24 秒还是 32 秒？" }))
      .toHaveAttribute("href", "/zh/guides/choose-clothing-video-length");
    expect(within(guides).getByRole("link", { name: "AI 服装视频为什么会变形或漂移？" }))
      .toHaveAttribute("href", "/zh/guides/why-ai-clothing-videos-deform");
    expect(within(guides).getByRole("link", { name: "如何规划服装商品视频分镜清单？" }))
      .toHaveAttribute("href", "/zh/guides/plan-clothing-video-shots");
    expect(within(guides).getByRole("link", { name: "AI 服装视频发布前要检查什么？" }))
      .toHaveAttribute("href", "/zh/guides/review-clothing-video-before-publishing");
    expect(within(guides).getByRole("link", { name: "服装视频用白底还是场景背景？" }))
      .toHaveAttribute("href", "/zh/guides/choose-background-for-clothing-video");
    expect(within(guides).getByRole("link", { name: "服装商品视频封面图怎么选？" }))
      .toHaveAttribute("href", "/zh/guides/choose-clothing-video-cover-image");
    expect(within(guides).getByRole("link", { name: "制作 AI 视频前，什么情况下应该重拍服装图？" }))
      .toHaveAttribute("href", "/zh/guides/when-to-reshoot-clothing-photos");
    expect(within(guides).getByRole("link", { name: "如何用三张服装图制作 Shopify 商品页视频？" }))
      .toHaveAttribute("href", "/zh/guides/ai-clothing-video-for-shopify-product-pages");
    expect(within(guides).getByRole("link", { name: "如何用三张服装图制作 TikTok 和 Reels 短视频？" }))
      .toHaveAttribute("href", "/zh/guides/ai-clothing-video-for-tiktok-reels");
    expect(within(guides).getByRole("link", { name: "如何用商品图制作服装新品上架视频？" }))
      .toHaveAttribute("href", "/zh/guides/clothing-product-launch-video-from-photos");
    expect(within(guides).getByRole("link", { name: "如何为电商平台准备服装商品视频？" }))
      .toHaveAttribute("href", "/zh/guides/clothing-product-video-for-marketplaces");
    expect(within(guides).getByRole("link", { name: "AI 服装视频和传统商品视频拍摄怎么选？" }))
      .toHaveAttribute("href", "/zh/guides/ai-clothing-video-vs-traditional-production");
    expect(within(guides).getByRole("link", { name: "服装商品视频和图片轮播分别应该展示什么？" }))
      .toHaveAttribute("href", "/zh/guides/clothing-product-video-vs-image-carousel");
    expect(within(guides).getByRole("link", { name: "什么情况下不应该使用 AI 服装视频？" }))
      .toHaveAttribute("href", "/zh/guides/when-not-to-use-ai-clothing-video");
    expect(within(guides).getAllByRole("link")).toHaveLength(19);
    expect(mocks.recordFunnelEventSafely).toHaveBeenCalledWith(
      expect.objectContaining({
        eventName: "landing_viewed",
        source: "server",
        userId: null,
        path: "/zh/three-images-to-clothing-video",
        metadata: { sourcePage: "three_images_landing" },
      }),
    );
  });
});
