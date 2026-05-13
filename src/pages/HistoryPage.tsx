import { useEffect, useState } from "react"
import { Header } from "@/components/layout/header"
import { Badge } from "@/components/ui/badge"
import { Copy, Check, Trash2, TrendingUp, Sparkles, ChevronDown, ChevronUp } from "lucide-react"
import { PlatformIcon } from "@/components/ui/platform-icon"

interface HistoryItem {
  id: string
  platform: string
  contentType: string
  topic: string
  tone: string
  mode: "single" | "batch"
  content: string
  posts: string[]
  usedTrends: boolean
  createdAt: string
}

const platformBadge: Record<string, string> = {
  facebook: "bg-blue-100 text-blue-700",
  tiktok: "bg-pink-100 text-pink-700",
  instagram: "bg-purple-100 text-purple-700",
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return "vừa xong"
  if (m < 60) return `${m} phút trước`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} giờ trước`
  return `${Math.floor(h / 24)} ngày trước`
}

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [filter, setFilter] = useState<string>("all")

  useEffect(() => {
    fetch("/api/history")
      .then((r) => r.json())
      .then((d) => { setItems(d.items || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const copy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  const remove = async (id: string) => {
    await fetch(`/api/history/${id}`, { method: "DELETE" })
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  const filtered = filter === "all" ? items : items.filter((i) => i.platform === filter)

  return (
    <div className="min-h-screen bg-slate-50/50">
      <Header title="Lịch sử content" description="Tất cả content đã tạo bằng AI" />

      <div className="p-6 max-w-4xl">
        {/* Filter */}
        <div className="flex gap-2 mb-5">
          {["all", "facebook", "tiktok", "instagram"].map((p) => (
            <button key={p} onClick={() => setFilter(p)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                filter === p ? "bg-slate-900 text-white border-slate-900" : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
              }`}
            >
              {p !== "all" && <PlatformIcon platform={p as "facebook" | "tiktok" | "instagram"} size="xs" />}
              {p === "all" ? "Tất cả" : p.charAt(0).toUpperCase() + p.slice(1)}
              <span className="ml-0.5 text-[10px] opacity-60">
                {p === "all" ? items.length : items.filter((i) => i.platform === p).length}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20 text-slate-300">
            <Sparkles size={28} className="animate-pulse" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-300">
            <Sparkles size={40} className="mb-3 opacity-30" />
            <p className="text-sm text-slate-400">Chưa có content nào</p>
            <p className="text-xs text-slate-300 mt-1">Vào Tạo Content để bắt đầu</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => {
              const isOpen = expanded === item.id
              const displayText = item.mode === "batch" && item.posts.length > 0
                ? item.posts[0] : item.content

              return (
                <div key={item.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                  {/* Header row */}
                  <div className="flex items-center gap-3 px-4 py-3">
                    <div className="shrink-0">
                      <PlatformIcon
                        platform={item.platform as "facebook" | "tiktok" | "instagram"}
                        size="lg"
                        className={item.platform === "facebook" ? "text-blue-500" : item.platform === "tiktok" ? "text-pink-500" : "text-purple-500"}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="secondary" className={`text-[10px] capitalize ${platformBadge[item.platform] || "bg-slate-100 text-slate-500"}`}>
                          {item.platform}
                        </Badge>
                        <span className="text-[10px] text-slate-400">{item.contentType}</span>
                        {item.mode === "batch" && (
                          <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-md font-medium">
                            {item.posts.length} bài
                          </span>
                        )}
                        {item.usedTrends && (
                          <span className="flex items-center gap-0.5 text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                            <TrendingUp size={9} /> Trend
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-slate-800 truncate mt-0.5">{item.topic}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-[10px] text-slate-400 mr-1">{timeAgo(item.createdAt)}</span>
                      <button onClick={() => copy(item.content, item.id)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
                        {copied === item.id ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} className="text-slate-400" />}
                      </button>
                      <button onClick={() => remove(item.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 transition-colors">
                        <Trash2 size={13} className="text-slate-300 hover:text-red-400" />
                      </button>
                      <button onClick={() => setExpanded(isOpen ? null : item.id)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
                        {isOpen ? <ChevronUp size={13} className="text-slate-400" /> : <ChevronDown size={13} className="text-slate-400" />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded content */}
                  {isOpen && (
                    <div className="border-t border-slate-100 px-4 py-3 bg-slate-50/50">
                      {item.mode === "batch" && item.posts.length > 0 ? (
                        <div className="space-y-3">
                          {item.posts.map((post, i) => (
                            <div key={i} className="bg-white rounded-xl border border-slate-100 p-3">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] font-semibold text-slate-500">BÀI {i + 1}</span>
                                <button onClick={() => copy(post, `${item.id}-${i}`)}
                                  className="p-1 rounded hover:bg-slate-100">
                                  {copied === `${item.id}-${i}` ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} className="text-slate-400" />}
                                </button>
                              </div>
                              <pre className="whitespace-pre-wrap text-xs text-slate-700 font-sans leading-relaxed">{post}</pre>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <pre className="whitespace-pre-wrap text-xs text-slate-700 font-sans leading-relaxed">{displayText}</pre>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
