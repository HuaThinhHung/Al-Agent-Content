export interface CalendarPost {
  id: string
  platform: string
  title: string
  content: string
  scheduledDate: string  // ISO date string YYYY-MM-DD
  scheduledTime: string  // HH:mm
  status: "scheduled" | "draft" | "published"
  createdAt: Date
}

class CalendarStore {
  private posts: CalendarPost[] = []

  add(item: Omit<CalendarPost, "id" | "createdAt">): CalendarPost {
    const entry: CalendarPost = { ...item, id: `cal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, createdAt: new Date() }
    this.posts.push(entry)
    return entry
  }

  getAll(): CalendarPost[] {
    return this.posts.sort((a, b) => {
      const da = `${a.scheduledDate}T${a.scheduledTime}`
      const db = `${b.scheduledDate}T${b.scheduledTime}`
      return da.localeCompare(db)
    })
  }

  update(id: string, partial: Partial<Omit<CalendarPost, "id" | "createdAt">>): CalendarPost | null {
    const idx = this.posts.findIndex((p) => p.id === id)
    if (idx === -1) return null
    this.posts[idx] = { ...this.posts[idx], ...partial }
    return this.posts[idx]
  }

  delete(id: string): boolean {
    const idx = this.posts.findIndex((p) => p.id === id)
    if (idx === -1) return false
    this.posts.splice(idx, 1)
    return true
  }
}

export const calendarStore = new CalendarStore()
