export interface HistoryItem {
  id: string
  platform: string
  contentType: string
  topic: string
  tone: string
  mode: "single" | "batch"
  content: string
  posts: string[]
  usedTrends: boolean
  createdAt: Date
}

class HistoryStore {
  private items: HistoryItem[] = []

  add(item: Omit<HistoryItem, "id" | "createdAt">): HistoryItem {
    const entry: HistoryItem = { ...item, id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, createdAt: new Date() }
    this.items.unshift(entry)
    if (this.items.length > 200) this.items = this.items.slice(0, 200)
    return entry
  }

  getAll(): HistoryItem[] { return this.items }

  getById(id: string): HistoryItem | undefined { return this.items.find((i) => i.id === id) }

  delete(id: string): boolean {
    const idx = this.items.findIndex((i) => i.id === id)
    if (idx === -1) return false
    this.items.splice(idx, 1)
    return true
  }

  stats() {
    const byPlatform = this.items.reduce<Record<string, number>>((acc, i) => {
      acc[i.platform] = (acc[i.platform] || 0) + 1
      return acc
    }, {})
    const thisWeek = this.items.filter(
      (i) => Date.now() - i.createdAt.getTime() < 7 * 24 * 60 * 60 * 1000
    ).length
    const thisMonth = this.items.filter(
      (i) => Date.now() - i.createdAt.getTime() < 30 * 24 * 60 * 60 * 1000
    ).length
    return { total: this.items.length, thisWeek, thisMonth, byPlatform }
  }
}

export const historyStore = new HistoryStore()
