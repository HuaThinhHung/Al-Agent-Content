import { Router, Request, Response } from "express"
import Anthropic from "@anthropic-ai/sdk"

const router = Router()
const getAnthropic = () => new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const platformContext: Record<string, string> = {
  facebook: "Facebook (dạng bài đăng dài, fanpage, group, quảng cáo)",
  tiktok: "TikTok (video ngắn 15-60s, script, trending âm nhạc, hashtag challenge)",
  instagram: "Instagram (ảnh đẹp, reels, story, caption dài, nhiều hashtag)",
}

// POST /api/social/analyze
router.post("/analyze", async (req: Request, res: Response) => {
  const { platform, handle } = req.body
  if (!handle) { res.status(400).json({ error: "Thiếu tên đối thủ" }); return }

  try {
    const prompt = `Bạn là chuyên gia Social Media Marketing thời trang nam Việt Nam.

NHIỆM VỤ: Phân tích chiến lược ${platformContext[platform] || platform} của thương hiệu "${handle}"

Dựa trên kiến thức về thị trường thời trang nam Việt Nam, hãy phân tích:

## 📊 TỔNG QUAN HIỆN DIỆN TRÊN ${platform.toUpperCase()}
(Ước tính followers, tần suất đăng, loại content chính)

## 🎯 CHIẾN LƯỢC CONTENT
(Chủ đề hay dùng, format phổ biến, tone of voice, cách dùng hashtag)

## 💪 ĐIỂM MẠNH TRÊN ${platform.toUpperCase()}
(3-4 điều họ làm tốt)

## ⚠️ ĐIỂM YẾU & CƠ HỘI CHO HUSSIO
(3-4 điểm HUSSIO có thể làm tốt hơn)

## 🚀 CHIẾN THUẬT HUSSIO NÊN ÁP DỤNG NGAY
(3 hành động cụ thể, thực tế để cạnh tranh hiệu quả trên ${platform})

Phân tích thực tế, có tính ứng dụng cao cho đội content của HUSSIO.`

    const message = await getAnthropic().messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2048,
      messages: [{ role: "user", content: prompt }],
    })

    const content = message.content[0]
    if (content.type !== "text") throw new Error("Unexpected response type")
    res.json({ result: content.text })
  } catch (error) {
    console.error("Social analyze error:", error)
    res.status(500).json({ error: "Lỗi khi phân tích. Vui lòng thử lại." })
  }
})

// POST /api/social/trends
router.post("/trends", async (req: Request, res: Response) => {
  const { platform, industry } = req.body

  try {
    const prompt = `Bạn là chuyên gia Social Media Marketing tại Việt Nam, am hiểu xu hướng ${platformContext[platform] || platform}.

NHIỆM VỤ: Cung cấp xu hướng content cho ngành "${industry || "thời trang nam công sở"}" trên ${platform.toUpperCase()}

## 🔥 TOP HASHTAG ĐANG TRENDING
(10-15 hashtag hiệu quả nhất, kèm lý do)

## 📈 CHỦ ĐỀ CONTENT ĐƯỢC TƯƠNG TÁC CAO
(5-7 chủ đề đang hot, ví dụ cụ thể)

## 🎬 FORMAT CONTENT HIỆU QUẢ NHẤT TRÊN ${platform.toUpperCase()}
(3-4 format với tỷ lệ tương tác cao)

## ⏰ THỜI ĐIỂM ĐĂNG TỐI ƯU
(Khung giờ vàng, ngày trong tuần phù hợp cho thời trang nam)

## 💡 XU HƯỚNG MỚI NỔI CẦN CHÚ Ý
(2-3 trend đang lên, HUSSIO nên thử sớm)

Thông tin thực tế, cập nhật cho thị trường Việt Nam 2026.`

    const message = await getAnthropic().messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2048,
      messages: [{ role: "user", content: prompt }],
    })

    const content = message.content[0]
    if (content.type !== "text") throw new Error("Unexpected response type")
    res.json({ result: content.text })
  } catch (error) {
    console.error("Social trends error:", error)
    res.status(500).json({ error: "Lỗi khi lấy xu hướng. Vui lòng thử lại." })
  }
})

// POST /api/social/ideas
router.post("/ideas", async (req: Request, res: Response) => {
  const { platform, industry, handle } = req.body

  try {
    const prompt = `Bạn là Creative Content Strategist cho thương hiệu HUSSIO (thời trang nam công sở Việt Nam, phân khúc mid-premium).

NHIỆM VỤ: Tạo 10 ý tưởng content độc đáo cho ${platformContext[platform] || platform}
Ngành: ${industry || "thời trang nam công sở"}
${handle ? `Tham khảo đối thủ: ${handle}` : ""}

Với mỗi ý tưởng, cung cấp:
**[Số]. [Tên ý tưởng]**
- 🎯 Hook: [Câu mở đầu thu hút]
- 📝 Nội dung: [Mô tả ngắn bài đăng]
- #️⃣ Hashtag: [3-5 hashtag chính]
- ⏰ Đăng lúc: [Thời điểm tối ưu]
- 💥 Điểm độc đáo: [Tại sao bài này nổi bật hơn đối thủ]

Tập trung vào:
- Content giúp HUSSIO nổi bật hơn các đối thủ
- Phù hợp với khách hàng nam 22-40 tuổi, dân văn phòng Việt Nam
- Tone tự tin, chuyên nghiệp nhưng gần gũi
- Có thể thực hiện ngay với nguồn lực nhỏ`

    const message = await getAnthropic().messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 3000,
      messages: [{ role: "user", content: prompt }],
    })

    const content = message.content[0]
    if (content.type !== "text") throw new Error("Unexpected response type")
    res.json({ result: content.text })
  } catch (error) {
    console.error("Social ideas error:", error)
    res.status(500).json({ error: "Lỗi khi tạo ý tưởng. Vui lòng thử lại." })
  }
})

export default router
