import { Router, Request, Response } from "express"
import Anthropic from "@anthropic-ai/sdk"

const router = Router()
const getAnthropic = () => new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

router.post("/", async (req: Request, res: Response) => {
  const { competitorName, competitorInfo, analysisType } = req.body
  if (!competitorName) {
    res.status(400).json({ error: "Thiếu tên đối thủ cạnh tranh" })
    return
  }

  try {
    const prompt = `Bạn là chuyên gia marketing thời trang nam Việt Nam, đang tư vấn cho thương hiệu HUSSIO (quần áo nam công sở mid-range đến premium).

NHIỆM VỤ: Phân tích đối thủ "${competitorName}" — Loại: ${analysisType || "Toàn diện"}
${competitorInfo ? `Thông tin biết được: ${competitorInfo}` : ""}

Hãy phân tích và đưa ra:

## 1. ĐIỂM MẠNH CỦA ${competitorName.toUpperCase()}
(3-5 điểm mạnh có thể quan sát được)

## 2. ĐIỂM YẾU / CƠ HỘI CHO HUSSIO
(3-5 điểm HUSSIO có thể tận dụng)

## 3. CHIẾN LƯỢC CONTENT CỦA ĐỐI THỦ
(Cách họ đang làm content trên mạng xã hội)

## 4. ĐỀ XUẤT HÀNH ĐỘNG CHO HUSSIO
(3-5 hành động cụ thể, có thể thực hiện ngay)

## 5. 3 Ý TƯỞNG CONTENT ĐỂ VƯỢT TRỘI HƠN
(Ý tưởng cụ thể, độc đáo, phù hợp HUSSIO)

Phân tích thực tế dựa trên kiến thức thị trường thời trang nam Việt Nam.`

    const message = await getAnthropic().messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2048,
      messages: [{ role: "user", content: prompt }],
    })

    const content = message.content[0]
    if (content.type !== "text") throw new Error("Unexpected response type")
    res.json({ result: content.text })
  } catch (error) {
    console.error("Competitor error:", error)
    res.status(500).json({ error: "Lỗi khi phân tích. Vui lòng thử lại." })
  }
})

export default router
