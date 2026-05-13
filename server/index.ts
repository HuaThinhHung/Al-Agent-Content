import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import generateRouter from "./routes/generate"
import competitorRouter from "./routes/competitor"
import socialRouter from "./routes/social"
import scraperRouter from "./routes/scraper"
import historyRouter from "./routes/history"
import settingsRouter from "./routes/settings"
import calendarRouter from "./routes/calendar"

dotenv.config({ path: ".env.local" })

const apifyKey = process.env.APIFY_API_KEY
console.log("[startup] APIFY_API_KEY:", apifyKey ? `${apifyKey.slice(0, 15)}... (${apifyKey.length} chars)` : "MISSING")
console.log("[startup] ANTHROPIC_API_KEY:", process.env.ANTHROPIC_API_KEY ? "loaded" : "MISSING")

const app = express()
app.use(cors())
app.use(express.json())

app.use("/api/generate", generateRouter)
app.use("/api/competitor", competitorRouter)
app.use("/api/social", socialRouter)
app.use("/api/scraper", scraperRouter)
app.use("/api/history", historyRouter)
app.use("/api/settings", settingsRouter)
app.use("/api/calendar", calendarRouter)

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", model: "claude-sonnet-4-6" })
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`)
})
