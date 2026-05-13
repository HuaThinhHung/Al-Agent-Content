import { Router, Request, Response } from "express"
import { calendarStore } from "../lib/calendar-store"

const router = Router()

router.get("/", (_req, res: Response) => {
  res.json({ posts: calendarStore.getAll() })
})

router.post("/", (req: Request, res: Response) => {
  const { platform, title, content, scheduledDate, scheduledTime, status } = req.body
  if (!platform || !title || !scheduledDate || !scheduledTime) {
    res.status(400).json({ error: "Thiếu thông tin bắt buộc" }); return
  }
  const post = calendarStore.add({ platform, title, content: content || "", scheduledDate, scheduledTime, status: status || "draft" })
  res.json(post)
})

router.patch("/:id", (req: Request, res: Response) => {
  const post = calendarStore.update(req.params.id, req.body)
  if (!post) { res.status(404).json({ error: "Không tìm thấy" }); return }
  res.json(post)
})

router.delete("/:id", (req: Request, res: Response) => {
  const ok = calendarStore.delete(req.params.id)
  if (!ok) { res.status(404).json({ error: "Không tìm thấy" }); return }
  res.json({ ok: true })
})

export default router
