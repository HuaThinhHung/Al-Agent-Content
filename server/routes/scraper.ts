import { Router, Request, Response } from "express"
import Anthropic from "@anthropic-ai/sdk"
import { contextStore, ScrapedPost, TrendContext } from "../lib/context-store"

const router = Router()
const APIFY_BASE = "https://api.apify.com/v2"

function getApifyToken(): string | undefined {
  return process.env.APIFY_API_KEY
}

function getAnthropic() {
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
}

// ── Apify helpers ─────────────────────────────────────────────────────────────

async function startRun(actorId: string, input: object, token: string): Promise<string> {
  const res = await fetch(`${APIFY_BASE}/acts/${actorId}/runs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Apify start run failed: ${err}`)
  }
  const data = await res.json() as { data: { id: string } }
  return data.data.id
}

async function waitForRun(runId: string, token: string, maxWaitMs = 120_000): Promise<void> {
  const start = Date.now()
  while (Date.now() - start < maxWaitMs) {
    await new Promise(r => setTimeout(r, 3000))
    const res = await fetch(`${APIFY_BASE}/actor-runs/${runId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json() as { data: { status: string } }
    const status = data.data.status
    if (status === "SUCCEEDED") return
    if (status === "FAILED" || status === "ABORTED") {
      throw new Error(`Apify run ${status}`)
    }
  }
  throw new Error("Apify run timed out after 2 minutes")
}

async function getDatasetItems(runId: string, token: string): Promise<unknown[]> {
  const res = await fetch(
    `${APIFY_BASE}/actor-runs/${runId}/dataset/items?limit=25`,
    { headers: { Authorization: `Bearer ${token}` } }
  )
  return (await res.json()) as unknown[]
}

// ── POST /api/scraper/tiktok ──────────────────────────────────────────────────
// Body: { hashtags: string[] }   e.g. ["thoidangnam", "mensfashion"]
router.post("/tiktok", async (req: Request, res: Response) => {
  const { hashtags = ["thoidangnam", "mensfashionvietnam"] } = req.body

  const token = getApifyToken()
  if (!token) {
    res.status(500).json({ error: "APIFY_API_KEY chưa được cấu hình" })
    return
  }

  try {
    const runId = await startRun("clockworks~tiktok-scraper", {
      hashtags,
      resultsPerPage: 20,
      shouldDownloadVideos: false,
      shouldDownloadCovers: false,
      shouldDownloadSubtitles: false,
      maxRequestRetries: 3,
      proxyConfiguration: { useApifyProxy: true },
    }, token)

    await waitForRun(runId, token)
    const items = await getDatasetItems(runId, token) as Record<string, unknown>[]

    const posts: ScrapedPost[] = items.map((v) => ({
      text: String(v.text || ""),
      hashtags: ((v.hashtags as Array<{ name?: string } | string> | undefined) || [])
        .map((h) => typeof h === "string" ? h : (h?.name || ""))
        .filter(Boolean),
      engagement:
        Number((v.statsV2 as Record<string, unknown>)?.playCount || 0) +
        Number((v.statsV2 as Record<string, unknown>)?.likeCount || 0),
      platform: "tiktok",
      url: String(v.webVideoUrl || ""),
      author: String((v.authorMeta as Record<string, unknown>)?.name || ""),
    }))

    const ctx: TrendContext = {
      id: `tiktok-${Date.now()}`,
      platform: "tiktok",
      source: hashtags.map((h: string) => `#${h}`).join(", "),
      scrapedAt: new Date(),
      posts,
    }
    contextStore.set(ctx)

    res.json({ id: ctx.id, posts, source: ctx.source, scrapedAt: ctx.scrapedAt })
  } catch (error) {
    console.error("TikTok scrape error:", error)
    res.status(500).json({ error: String(error) })
  }
})

// ── POST /api/scraper/facebook ────────────────────────────────────────────────
// Body: { pageUrl: string }   e.g. "https://www.facebook.com/aristino"
router.post("/facebook", async (req: Request, res: Response) => {
  const { pageUrl } = req.body
  if (!pageUrl) { res.status(400).json({ error: "Thiếu pageUrl" }); return }

  const token = getApifyToken()
  if (!token) {
    res.status(500).json({ error: "APIFY_API_KEY chưa được cấu hình" })
    return
  }

  try {
    const runId = await startRun("apify~facebook-posts-scraper", {
      startUrls: [{ url: pageUrl }],
      maxPosts: 20,
      maxPostDate: null,
      proxyConfiguration: { useApifyProxy: true },
    }, token)

    await waitForRun(runId, token)
    const items = await getDatasetItems(runId, token) as Record<string, unknown>[]

    const posts: ScrapedPost[] = items
      .filter((p) => p.message || p.text)
      .map((p) => {
        const msg = String(p.message || p.text || "")
        const tags = (msg.match(/#\w+/g) || []).map((t) => t.slice(1))
        return {
          text: msg,
          hashtags: tags,
          engagement:
            Number(
              ((p.likes as Record<string, unknown>)?.summary as Record<string, unknown>)?.total_count || p.likesCount || 0
            ) +
            Number(
              ((p.comments as Record<string, unknown>)?.summary as Record<string, unknown>)?.total_count || p.commentsCount || 0
            ),
          platform: "facebook",
          url: String(p.url || p.link || ""),
        }
      })

    const pageName = pageUrl.replace(/.*facebook\.com\//, "").replace(/\/$/, "")
    const ctx: TrendContext = {
      id: `facebook-${Date.now()}`,
      platform: "facebook",
      source: pageName,
      scrapedAt: new Date(),
      posts,
    }
    contextStore.set(ctx)

    res.json({ id: ctx.id, posts, source: ctx.source, scrapedAt: ctx.scrapedAt })
  } catch (error) {
    console.error("Facebook scrape error:", error)
    res.status(500).json({ error: String(error) })
  }
})

// ── POST /api/scraper/instagram ──────────────────────────────────────────────
// Body: { hashtags?: string[] } | { username?: string }
router.post("/instagram", async (req: Request, res: Response) => {
  const { hashtags, username } = req.body
  if (!hashtags?.length && !username) {
    res.status(400).json({ error: "Cần hashtags hoặc username" }); return
  }

  const token = getApifyToken()
  if (!token) {
    res.status(500).json({ error: "APIFY_API_KEY chưa được cấu hình" }); return
  }

  try {
    // Build start URLs — hashtag pages or profile page
    const startUrls: { url: string }[] = username
      ? [{ url: `https://www.instagram.com/${username}/` }]
      : (hashtags as string[]).map((h: string) => ({
          url: `https://www.instagram.com/explore/tags/${h.replace(/^#/, "")}/`,
        }))

    const runId = await startRun("apify~instagram-scraper", {
      directUrls: startUrls.map((u) => u.url),
      resultsType: "posts",
      resultsLimit: 20,
      addParentData: false,
      proxyConfiguration: { useApifyProxy: true },
    }, token)

    await waitForRun(runId, token)
    const items = await getDatasetItems(runId, token) as Record<string, unknown>[]

    const posts: ScrapedPost[] = items.map((v) => {
      const caption = String(v.caption || v.text || "")
      const tags = (caption.match(/#[\wÀ-ɏ]+/g) || []).map((t) => t.slice(1))
      return {
        text: caption,
        hashtags: tags,
        engagement: Number(v.likesCount || 0) + Number(v.commentsCount || 0),
        platform: "instagram",
        url: String(v.url || v.shortCode ? `https://www.instagram.com/p/${v.shortCode}/` : ""),
        author: String((v.ownerUsername as string) || ""),
      }
    })

    const source = username ? `@${username}` : (hashtags as string[]).map((h: string) => `#${h}`).join(", ")
    const ctx: TrendContext = {
      id: `instagram-${Date.now()}`,
      platform: "instagram",
      source,
      scrapedAt: new Date(),
      posts,
    }
    contextStore.set(ctx)

    res.json({ id: ctx.id, posts, source: ctx.source, scrapedAt: ctx.scrapedAt })
  } catch (error) {
    console.error("Instagram scrape error:", error)
    res.status(500).json({ error: String(error) })
  }
})

// ── POST /api/scraper/analyze ────────────────────────────────────────────────
// Body: { contextId: string }
router.post("/analyze", async (req: Request, res: Response) => {
  const { contextId } = req.body
  const ctx = contextId ? contextStore.get(contextId) : contextStore.getLatest()
  if (!ctx) { res.status(404).json({ error: "Không tìm thấy dữ liệu đã scrape" }); return }

  try {
    const postsText = ctx.posts
      .slice(0, 15)
      .map((p, i) => `[${i + 1}] Caption: "${p.text.slice(0, 200)}"\n    Hashtag: ${p.hashtags.slice(0, 8).join(", ")}\n    Engagement: ${p.engagement.toLocaleString()}`)
      .join("\n\n")

    const prompt = `Bạn là chuyên gia Social Media Marketing thị trường Việt Nam, phân tích dữ liệu thật vừa scrape từ ${ctx.platform === "tiktok" ? "TikTok" : "Facebook"} (${ctx.source}).

DỮ LIỆU ${ctx.posts.length} BÀI ĐĂNG THẬT:
${postsText}

Hãy phân tích và rút ra insights có thể áp dụng ngay cho thương hiệu thời trang nam HUSSIO:

## 🔥 TOP HASHTAG ĐANG HOT
(Liệt kê 10 hashtag xuất hiện nhiều nhất, kèm tần suất)

## 📝 PATTERN CAPTION PHỔ BIẾN
(Cấu trúc câu, độ dài, emoji, tone thường dùng)

## 💥 YẾU TỐ GIÚP BÀI CÓ ENGAGEMENT CAO
(Phân tích các bài có lượt tương tác cao nhất)

## 🎯 3 Ý TƯỞNG CONTENT HUSSIO NÊN LÀM NGAY
(Dựa trên trend thực tế vừa phân tích, cụ thể và khả thi)

## ⏰ NHẬN XÉT THÊM
(Thời điểm, format, điều gì đang trending trong ngành)`

    const message = await getAnthropic().messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2500,
      messages: [{ role: "user", content: prompt }],
    })

    const analysis = (message.content[0] as { type: string; text: string }).text
    contextStore.setAnalysis(ctx.id, analysis)

    res.json({ analysis, contextId: ctx.id })
  } catch (error) {
    console.error("Analyze error:", error)
    res.status(500).json({ error: "Lỗi khi phân tích. Thử lại." })
  }
})

// ── GET /api/scraper/context ──────────────────────────────────────────────────
router.get("/context", (_req, res) => {
  const all = contextStore.getAll().map((c) => ({
    id: c.id,
    platform: c.platform,
    source: c.source,
    scrapedAt: c.scrapedAt,
    postCount: c.posts.length,
    hasAnalysis: !!c.analysis,
  }))
  res.json({ contexts: all, latest: contextStore.getLatest()?.id ?? null })
})

export default router
