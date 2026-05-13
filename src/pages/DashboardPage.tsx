import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Header } from "@/components/layout/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Sparkles, TrendingUp, FileText, ArrowUpRight, ArrowRight, Zap, DatabaseZap, Copy, Check } from "lucide-react"
import { PlatformIcon } from "@/components/ui/platform-icon"

interface Stats { total: number; thisWeek: number; thisMonth: number; byPlatform: Record<string, number> }
interface HistoryItem { id: string; platform: string; contentType: string; topic: string; content: string; mode: string; usedTrends: boolean; createdAt: string }

const platformGradient: Record<string, string> = {
  facebook: "from-blue-500 to-blue-700",
  tiktok: "from-pink-500 to-rose-600",
  instagram: "from-purple-500 to-indigo-600",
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

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({ total: 0, thisWeek: 0, thisMonth: 0, byPlatform: {} })
  const [recent, setRecent] = useState<HistoryItem[]>([])
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    fetch("/api/history")
      .then((r) => r.json())
      .then((d) => {
        setStats(d.stats)
        setRecent((d.items as HistoryItem[]).slice(0, 5))
      })
      .catch(() => {})
  }, [])

  const copy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  const platforms = ["facebook", "tiktok", "instagram"] as const
  const platformDesc: Record<string, string> = {
    facebook: "Bài đăng · Story · Quảng cáo",
    tiktok: "Script · Caption · Trend",
    instagram: "Caption · Reels · Story",
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <Header title="Dashboard" description="Tổng quan hoạt động content của HUSSIO" />

      <div className="p-6 space-y-6 max-w-7xl">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-linear-to-r from-[#0f172a] to-[#1e3a5f] p-6 text-white">
          <div className="relative z-10">
            <p className="text-blue-300 text-sm font-medium mb-1">Xin chào 👋</p>
            <h2 className="text-2xl font-bold mb-1">HUSSIO AI Content</h2>
            <p className="text-slate-400 text-sm max-w-md">
              Đã tạo <span className="text-white font-semibold">{stats.total} bài content</span>, tuần này thêm{" "}
              <span className="text-white font-semibold">{stats.thisWeek} bài</span> mới.
            </p>
            <div className="flex gap-2 mt-4">
              <Link to="/generator">
                <Button className="bg-blue-500 hover:bg-blue-400 text-white border-0 h-9 text-sm rounded-xl gap-1.5">
                  <Zap size={14} /> Tạo content ngay <ArrowRight size={13} />
                </Button>
              </Link>
              <Link to="/scraper">
                <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent h-9 text-sm rounded-xl gap-1.5">
                  <DatabaseZap size={14} /> Scrape trend
                </Button>
              </Link>
            </div>
          </div>
          <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-blue-500/10 blur-2xl" />
          <div className="absolute right-20 -bottom-8 w-32 h-32 rounded-full bg-indigo-500/15 blur-xl" />
          <div className="absolute right-4 bottom-4 opacity-20 text-6xl select-none">✦</div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "Tổng content", value: stats.total, sub: "tất cả thời gian", icon: FileText, gradient: "from-blue-500 to-blue-600", change: `+${stats.thisWeek}` },
            { title: "Tuần này", value: stats.thisWeek, sub: "7 ngày qua", icon: Sparkles, gradient: "from-violet-500 to-purple-600", change: stats.thisWeek > 0 ? "active" : "—" },
            { title: "Tháng này", value: stats.thisMonth, sub: "30 ngày qua", icon: TrendingUp, gradient: "from-emerald-500 to-green-500", change: `+${stats.thisMonth}` },
            { title: "Facebook", value: stats.byPlatform["facebook"] || 0, sub: "bài đã tạo", icon: FileText, gradient: "from-blue-400 to-blue-600", change: `TikTok: ${stats.byPlatform["tiktok"] || 0}` },
          ].map((s) => {
            const Icon = s.icon
            return (
              <Card key={s.title} className="border-0 shadow-sm bg-white rounded-2xl overflow-hidden">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl bg-linear-to-br ${s.gradient} flex items-center justify-center shadow-md`}>
                      <Icon size={18} className="text-white" />
                    </div>
                    <span className="flex items-center gap-0.5 text-xs font-medium text-emerald-600">
                      <ArrowUpRight size={12} />{s.change}
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-slate-900">{s.value}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{s.title}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{s.sub}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Platforms + Recent */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Platform quick-create */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-700 mb-1">Tạo nhanh theo nền tảng</h3>
            {platforms.map((p) => (
              <Link key={p} to="/generator" className="block group">
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className={`w-11 h-11 rounded-xl bg-linear-to-br ${platformGradient[p]} flex items-center justify-center shadow-md shrink-0`}>
                    <PlatformIcon platform={p} size="lg" className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800 text-sm capitalize">{p}</p>
                    <p className="text-xs text-slate-400 truncate">{platformDesc[p]}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-slate-700">{stats.byPlatform[p] || 0}</p>
                    <p className="text-[10px] text-slate-400">bài</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Recent content */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-sm bg-white rounded-2xl h-full">
              <CardHeader className="pb-2 px-5 pt-5">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold text-slate-700">Content vừa tạo</CardTitle>
                  <Link to="/history" className="text-xs text-blue-500 hover:text-blue-600 flex items-center gap-0.5">
                    Xem tất cả <ArrowRight size={11} />
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                {recent.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-slate-300">
                    <Sparkles size={32} className="mb-2 opacity-30" />
                    <p className="text-sm text-slate-400">Chưa có content nào</p>
                    <Link to="/generator" className="mt-2 text-xs text-blue-500 underline">Tạo bài đầu tiên</Link>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {recent.map((item) => (
                      <div key={item.id} className="group flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="secondary" className={`text-[10px] px-2 py-0 h-4 capitalize ${platformBadge[item.platform] || "bg-slate-100 text-slate-500"}`}>
                              {item.platform}
                            </Badge>
                            <span className="text-[10px] text-slate-400">{item.contentType}</span>
                            {item.usedTrends && <span className="text-[10px] text-emerald-500 font-medium">· Trend</span>}
                          </div>
                          <p className="text-sm text-slate-800 font-medium truncate leading-snug">{item.topic}</p>
                        </div>
                        <div className="shrink-0 flex flex-col items-end gap-1">
                          <button onClick={() => copy(item.content, item.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-slate-200">
                            {copied === item.id ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} className="text-slate-400" />}
                          </button>
                          <span className="text-[10px] text-slate-400">{timeAgo(item.createdAt)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
