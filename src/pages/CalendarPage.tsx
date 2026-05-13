import { useEffect, useState } from "react"
import { Header } from "@/components/layout/header"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Calendar, Plus, Trash2, Check, X } from "lucide-react"
import { PlatformIcon } from "@/components/ui/platform-icon"

interface CalendarPost {
  id: string
  platform: string
  title: string
  content: string
  scheduledDate: string
  scheduledTime: string
  status: "scheduled" | "draft" | "published"
}

const platformBadge: Record<string, string> = {
  facebook: "bg-blue-100 text-blue-700",
  tiktok: "bg-pink-100 text-pink-700",
  instagram: "bg-purple-100 text-purple-700",
}
const statusConfig = {
  scheduled: { label: "Đã lên lịch", cls: "bg-emerald-100 text-emerald-700" },
  draft:     { label: "Nháp",        cls: "bg-slate-100 text-slate-500" },
  published: { label: "Đã đăng",     cls: "bg-blue-100 text-blue-700" },
}

function groupByDate(posts: CalendarPost[]) {
  const map: Record<string, CalendarPost[]> = {}
  posts.forEach((p) => {
    if (!map[p.scheduledDate]) map[p.scheduledDate] = []
    map[p.scheduledDate].push(p)
  })
  return Object.entries(map).sort(([a], [b]) => a.localeCompare(b))
}

function formatDate(iso: string) {
  const d = new Date(iso + "T00:00:00")
  return d.toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" })
}

const emptyForm = { platform: "facebook", title: "", content: "", scheduledDate: "", scheduledTime: "09:00", status: "draft" as const }

export default function CalendarPage() {
  const [posts, setPosts] = useState<CalendarPost[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const today = new Date().toISOString().slice(0, 10)

  useEffect(() => {
    fetch("/api/calendar").then((r) => r.json()).then((d) => setPosts(d.posts || [])).catch(() => {})
  }, [])

  const save = async () => {
    if (!form.title.trim() || !form.scheduledDate) { setError("Cần tiêu đề và ngày đăng"); return }
    setSaving(true); setError("")
    const res = await fetch("/api/calendar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (res.ok) { setPosts((prev) => [...prev, data]); setForm(emptyForm); setShowForm(false) }
    else setError(data.error)
    setSaving(false)
  }

  const updateStatus = async (id: string, status: CalendarPost["status"]) => {
    const res = await fetch(`/api/calendar/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    if (res.ok) setPosts((prev) => prev.map((p) => p.id === id ? { ...p, status } : p))
  }

  const remove = async (id: string) => {
    await fetch(`/api/calendar/${id}`, { method: "DELETE" })
    setPosts((prev) => prev.filter((p) => p.id !== id))
  }

  const grouped = groupByDate(posts)

  return (
    <div className="min-h-screen bg-slate-50/50">
      <Header title="Lịch content" description="Lên kế hoạch và theo dõi lịch đăng bài" />

      <div className="p-6 max-w-4xl">
        {/* Add button */}
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-slate-500">{posts.length} bài đã lên lịch</p>
          <button onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-medium hover:bg-slate-700 transition-colors">
            {showForm ? <X size={14} /> : <Plus size={14} />}
            {showForm ? "Đóng" : "Thêm bài mới"}
          </button>
        </div>

        {/* Add form */}
        {showForm && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 mb-5 space-y-4">
            <p className="text-sm font-semibold text-slate-700">Lên lịch bài đăng mới</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Nền tảng</label>
                <div className="flex gap-2">
                  {(["facebook", "tiktok", "instagram"] as const).map((p) => (
                    <button key={p} onClick={() => setForm({ ...form, platform: p })}
                      className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-xl border-2 text-xs font-medium transition-all ${
                        form.platform === p ? "border-blue-500 bg-blue-50" : "border-slate-100 hover:border-slate-200"
                      }`}>
                      <PlatformIcon platform={p} size="xs"
                        className={form.platform === p ? "text-blue-600" : "text-slate-400"} />
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Trạng thái</label>
                <div className="flex gap-2">
                  {(["draft", "scheduled"] as const).map((s) => (
                    <button key={s} onClick={() => setForm({ ...form, status: s })}
                      className={`flex-1 py-2 rounded-xl border-2 text-xs font-medium transition-all ${
                        form.status === s ? "border-slate-900 bg-slate-900 text-white" : "border-slate-100 text-slate-500 hover:border-slate-200"
                      }`}>
                      {s === "draft" ? "Nháp" : "Lên lịch"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Tiêu đề bài đăng <span className="text-red-400">*</span></label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="VD: Giới thiệu áo sơ mi Premium mới..." className="border-slate-200 rounded-xl h-9 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Ngày đăng <span className="text-red-400">*</span></label>
                <Input type="date" min={today} value={form.scheduledDate}
                  onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
                  className="border-slate-200 rounded-xl h-9 text-sm" />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Giờ đăng</label>
                <Input type="time" value={form.scheduledTime}
                  onChange={(e) => setForm({ ...form, scheduledTime: e.target.value })}
                  className="border-slate-200 rounded-xl h-9 text-sm" />
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Nội dung (tuỳ chọn)</label>
              <Textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="Paste content đã tạo từ Generator..." rows={3}
                className="border-slate-200 rounded-xl text-sm resize-none" />
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}
            <div className="flex gap-2">
              <button onClick={save} disabled={saving}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-medium hover:bg-slate-700 disabled:opacity-50 transition-colors">
                {saving ? "Đang lưu..." : "Lưu lịch"}
              </button>
              <button onClick={() => { setShowForm(false); setForm(emptyForm); setError("") }}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors">
                Huỷ
              </button>
            </div>
          </div>
        )}

        {/* Calendar list */}
        {grouped.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-300">
            <Calendar size={40} className="mb-3 opacity-30" />
            <p className="text-sm text-slate-400">Chưa có bài nào được lên lịch</p>
            <button onClick={() => setShowForm(true)} className="mt-2 text-xs text-blue-500 underline">Thêm bài đầu tiên</button>
          </div>
        ) : (
          <div className="space-y-4">
            {grouped.map(([date, dayPosts]) => (
              <div key={date} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
                  <Calendar size={14} className="text-slate-400" />
                  <span className="text-sm font-semibold text-slate-700">{formatDate(date)}</span>
                  <Badge variant="secondary" className="ml-auto text-xs">{dayPosts.length} bài</Badge>
                </div>
                <div className="divide-y divide-slate-50">
                  {dayPosts.map((post) => (
                    <div key={post.id} className="group flex items-center gap-3 px-4 py-3 hover:bg-slate-50/50 transition-colors">
                      <span className="text-xs font-mono text-slate-400 w-12 shrink-0">{post.scheduledTime}</span>
                      <PlatformIcon platform={post.platform as "facebook" | "tiktok" | "instagram"} size="sm"
                        className={post.platform === "facebook" ? "text-blue-400" : post.platform === "tiktok" ? "text-pink-400" : "text-purple-400"} />
                      <Badge variant="secondary" className={`text-[10px] shrink-0 capitalize ${platformBadge[post.platform] || ""}`}>
                        {post.platform}
                      </Badge>
                      <span className="text-sm text-slate-700 flex-1 truncate">{post.title}</span>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {post.status !== "published" && (
                          <button onClick={() => updateStatus(post.id, "published")} title="Đánh dấu đã đăng"
                            className="p-1 rounded-lg hover:bg-emerald-50">
                            <Check size={13} className="text-emerald-500" />
                          </button>
                        )}
                        {post.status === "draft" && (
                          <button onClick={() => updateStatus(post.id, "scheduled")} title="Lên lịch"
                            className="p-1 rounded-lg hover:bg-blue-50">
                            <Calendar size={13} className="text-blue-400" />
                          </button>
                        )}
                        <button onClick={() => remove(post.id)}
                          className="p-1 rounded-lg hover:bg-red-50">
                          <Trash2 size={13} className="text-slate-300 hover:text-red-400" />
                        </button>
                      </div>
                      <Badge variant="secondary" className={`text-[10px] shrink-0 ${statusConfig[post.status].cls}`}>
                        {statusConfig[post.status].label}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
