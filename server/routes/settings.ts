import { Router, Request, Response } from "express"
import { settingsStore } from "../lib/settings-store"

const router = Router()

router.get("/", (_req, res: Response) => {
  res.json(settingsStore.get())
})

router.put("/", (req: Request, res: Response) => {
  const updated = settingsStore.update(req.body)
  res.json(updated)
})

export default router
