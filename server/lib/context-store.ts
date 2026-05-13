export interface ScrapedPost {
  text: string
  hashtags: string[]
  engagement: number
  platform: string
  url?: string
  author?: string
}

export interface TrendContext {
  id: string
  platform: "tiktok" | "facebook" | "instagram"
  source: string
  scrapedAt: Date
  posts: ScrapedPost[]
  analysis?: string
}

class ContextStore {
  private store = new Map<string, TrendContext>()
  private latestId: string | null = null

  set(ctx: TrendContext) {
    this.store.set(ctx.id, ctx)
    this.latestId = ctx.id
  }

  get(id: string): TrendContext | undefined {
    return this.store.get(id)
  }

  getLatest(): TrendContext | undefined {
    if (!this.latestId) return undefined
    return this.store.get(this.latestId)
  }

  getAll(): TrendContext[] {
    return Array.from(this.store.values()).sort(
      (a, b) => b.scrapedAt.getTime() - a.scrapedAt.getTime()
    )
  }

  setAnalysis(id: string, analysis: string) {
    const ctx = this.store.get(id)
    if (ctx) ctx.analysis = analysis
  }
}

export const contextStore = new ContextStore()
