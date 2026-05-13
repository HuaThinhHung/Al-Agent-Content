import { Router, Request, Response } from "express"
import Anthropic from "@anthropic-ai/sdk"
import { contextStore } from "../lib/context-store"
import { historyStore } from "../lib/history-store"
import { settingsStore } from "../lib/settings-store"

const router = Router()
const getAnthropic = () => new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const platformGuide: Record<string, string> = {
  facebook:  "Tối đa 500 ký tự, emoji phù hợp, CTA rõ ràng, 3-5 hashtag",
  tiktok:    "Hook mạnh ở câu đầu (giữ người xem 3 giây đầu), ngắn gọn, trending, 5-10 hashtag viral",
  instagram: "Câu đầu hấp dẫn (bị cắt bởi 'xem thêm'), 150-300 ký tự, 10-20 hashtag",
}

function buildTrendSection(_platform: string): string {
  const ctx = contextStore.getLatest()
  if (!ctx || ctx.posts.length === 0) return ""
  const topHashtags = ctx.posts
    .flatMap((p) => p.hashtags)
    .reduce<Record<string, number>>((acc, tag) => { acc[tag] = (acc[tag] || 0) + 1; return acc }, {})
  const hotTags = Object.entries(topHashtags).sort(([, a], [, b]) => b - a).slice(0, 10).map(([tag]) => `#${tag}`).join(", ")
  const topPosts = ctx.posts.sort((a, b) => b.engagement - a.engagement).slice(0, 3).map((p) => `"${p.text.slice(0, 120)}..."`).join("\n  - ")
  return `
TREND DATA THẬT (vừa scrape từ ${ctx.platform === "tiktok" ? "TikTok" : ctx.platform === "instagram" ? "Instagram" : "Facebook"} — ${ctx.source}):
- Hashtag đang hot: ${hotTags}
- Top 3 caption có engagement cao nhất:
  - ${topPosts}
→ Hãy dùng các hashtag và phong cách viết phù hợp với trend thực tế này.`
}

// POST /api/generate
router.post("/", async (req: Request, res: Response) => {
  const { platform, contentType, topic, tone, additionalInfo, useTrends = false } = req.body
  if (!platform || !contentType || !topic) {
    res.status(400).json({ error: "Thiếu thông tin: platform, contentType, topic là bắt buộc" }); return
  }

  try {
    const brandContext = `Bạn là AI Content Creator chuyên nghiệp.\n${settingsStore.toPromptContext()}`
    const trendSection = useTrends ? buildTrendSection(platform) : ""

    const prompt = `${brandContext}
${trendSection}

NHIỆM VỤ: Tạo content ${contentType} cho ${platform.toUpperCase()}
- Chủ đề: ${topic}
- Tone: ${tone || "Chuyên nghiệp và gần gũi"}
${additionalInfo ? `- Thêm: ${additionalInfo}` : ""}

HƯỚNG DẪN PLATFORM: ${platformGuide[platform] || ""}

Tạo content theo định dạng:
---
📝 CONTENT CHÍNH:
[Nội dung bài đăng]

#️⃣ HASHTAG:
[Danh sách hashtag]

💡 GỢI Ý:
[1-2 gợi ý tối ưu]
---
Viết tự nhiên, không giống AI, phù hợp thương hiệu ${settingsStore.get().brandName}.`

    const message = await getAnthropic().messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    })

    const content = message.content[0]
    if (content.type !== "text") throw new Error("Unexpected response type")

    const saved = historyStore.add({ platform, contentType, topic, tone: tone || "Chuyên nghiệp và gần gũi", mode: "single", content: content.text, posts: [], usedTrends: useTrends })
    res.json({ result: content.text, historyId: saved.id })
  } catch (error) {
    console.error("Generate error:", error)
    res.status(500).json({ error: "Lỗi khi tạo content. Vui lòng thử lại." })
  }
})

// POST /api/generate/batch
router.post("/batch", async (req: Request, res: Response) => {
  const { platform, contentType, topic, tone, additionalInfo, count = 5, useTrends = false } = req.body
  if (!platform || !topic) { res.status(400).json({ error: "Thiếu platform hoặc topic" }); return }

  const batchCount = Math.min(Math.max(Number(count), 2), 10)

  try {
    const brandContext = `Bạn là AI Content Creator chuyên nghiệp.\n${settingsStore.toPromptContext()}`
    const trendSection = useTrends ? buildTrendSection(platform) : ""

    const prompt = `${brandContext}
${trendSection}

NHIỆM VỤ: Tạo ${batchCount} bài ${contentType || "post"} KHÁC NHAU cho ${platform.toUpperCase()}
- Chủ đề chung: ${topic}
- Tone: ${tone || "Chuyên nghiệp và gần gũi"}
${additionalInfo ? `- Thêm: ${additionalInfo}` : ""}

HƯỚNG DẪN PLATFORM: ${platformGuide[platform] || ""}

Tạo ${batchCount} bài, mỗi bài có góc độ/hook khác nhau. Format:

===== BÀI 1 =====
📝 CONTENT:
[Nội dung]
#️⃣ HASHTAG: [hashtag]

===== BÀI 2 =====
📝 CONTENT:
[Nội dung]
#️⃣ HASHTAG: [hashtag]

... (tiếp tục đến bài ${batchCount})

Mỗi bài phải có hook khác nhau: storytelling, số liệu, câu hỏi, FOMO, tips...`

    const message = await getAnthropic().messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4000,
      messages: [{ role: "user", content: prompt }],
    })

    const content = message.content[0]
    if (content.type !== "text") throw new Error("Unexpected response type")

    const raw = content.text
    const posts = raw.split(/={3,}\s*BÀI\s*\d+\s*={3,}/).map((s: string) => s.trim()).filter((s: string) => s.length > 20)

    const saved = historyStore.add({ platform, contentType: contentType || "post", topic, tone: tone || "Chuyên nghiệp và gần gũi", mode: "batch", content: raw, posts, usedTrends: useTrends })
    res.json({ posts, raw, count: posts.length, historyId: saved.id })
  } catch (error) {
    console.error("Batch generate error:", error)
    res.status(500).json({ error: "Lỗi khi tạo content hàng loạt." })
  }
})

export default router
