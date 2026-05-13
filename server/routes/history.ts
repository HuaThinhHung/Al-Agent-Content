import { Router, Request, Response } from "express"
import { historyStore } from "../lib/history-store"

const router = Router()

router.get("/", (_req, res: Response) => {
  res.json({ items: historyStore.getAll(), stats: historyStore.stats() })
})

router.get("/stats", (_req, res: Response) => {
  res.json(historyStore.stats())
})

router.delete("/:id", (req: Request, res: Response) => {
  const ok = historyStore.delete(req.params.id)
  if (!ok) { res.status(404).json({ error: "Không tìm thấy" }); return }
  res.json({ ok: true })
})

export default router
