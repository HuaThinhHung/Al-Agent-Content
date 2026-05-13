import { useState } from "react"
import { Header } from "@/components/layout/header"
import { Input } from "@/components/ui/input"
import { Loader2, TrendingUp, Search, Lightbulb, BarChart2, Zap, Copy, Check } from "lucide-react"
import { PlatformIcon } from "@/components/ui/platform-icon"

type Platform = "facebook" | "tiktok" | "instagram"
type Tab = "analyze" | "trends" | "ideas"

const platformConfig = {
  facebook: { label: "Facebook", emoji: "📘", gradient: "from-blue-500 to-blue-700", color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-200" },
  tiktok:   { label: "TikTok",   emoji: "🎵", gradient: "from-pink-500 to-rose-600",  color: "text-pink-600", bg: "bg-pink-50",  border: "border-pink-200"  },
  instagram:{ label: "Instagram",emoji: "📸", gradient: "from-purple-500 to-indigo-600", color: "text-purple-600", bg: "bg-purple-50", border: "border-purple-200" },
}

const tabs: { key: Tab; label: string; icon: React.ElementType }[] = [
  { key: "analyze", label: "Phân tích đối thủ", icon: Search },
  { key: "trends",  label: "Xu hướng",          icon: TrendingUp },
  { key: "ideas",   label: "Ý tưởng content",   icon: Lightbulb },
]

const competitors = ["Aristino", "Manhattan", "Novelty", "Dandi", "Adam Store", "Owen", "Mattana"]

export default function SocialPage() {
  const [platform, setPlatform] = useState<Platform>("facebook")
  const [tab, setTab] = useState<Tab>("analyze")
  const [handle, setHandle] = useState("")
  const [industry, setIndustry] = useState("Thời trang nam công sở Việt Nam")
  const [result, setResult] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)

  const cfg = platformConfig[platform]

  const callAPI = async (endpoint: string, body: object) => {
    setError(""); setLoading(true); setResult("")
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || "Có lỗi xảy ra"); return }
      setResult(data.result)
    } catch {
      setError("Không thể kết nối server.")
    } finally {
      setLoading(false)
    }
  }

  const handleRun = () => {
    if (tab === "analyze") {
      if (!handle.trim()) { setError("Vui lòng nhập tên đối thủ"); return }
      callAPI("/api/social/analyze", { platform, handle })
    } else if (tab === "trends") {
      callAPI("/api/social/trends", { platform, industry })
    } else {
      callAPI("/api/social/ideas", { platform, industry, handle })
    }
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(result)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <Header title="Social Intelligence" description="Phân tích xu hướng và đối thủ trên mạng xã hội" />

      <div className="p-6 max-w-7xl">

        {/* Platform selector */}
        <div className="flex gap-3 mb-6">
          {(Object.entries(platformConfig) as [Platform, typeof platformConfig.facebook][]).map(([key, p]) => (
            <button
              key={key}
              onClick={() => { setPlatform(key); setResult(""); setError("") }}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border-2 font-medium text-sm transition-all ${
                platform === key
                  ? `border-current ${p.color} ${p.bg}`
                  : "border-slate-100 text-slate-500 bg-white hover:border-slate-200"
              }`}
            >
              <PlatformIcon platform={key} size="lg"
                className={platform === key ? p.color : "text-slate-400"} />
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6">

          {/* LEFT: Controls */}
          <div className="space-y-4">

            {/* Tabs */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-1.5 flex gap-1">
              {tabs.map((t) => {
                const Icon = t.icon
                return (
                  <button
                    key={t.key}
                    onClick={() => { setTab(t.key); setResult(""); setError("") }}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium transition-all ${
                      tab === t.key ? "bg-slate-900 text-white shadow-sm" : "text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    <Icon size={13} />{t.label}
                  </button>
                )
              })}
            </div>

            {/* Tab: Analyze */}
            {tab === "analyze" && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg bg-linear-to-br ${cfg.gradient} flex items-center justify-center`}>
                    <Search size={14} className="text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-700">Phân tích đối thủ</p>
                    <p className="text-[11px] text-slate-400">Chiến lược content trên {cfg.label}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-2">Chọn nhanh:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {competitors.map((c) => (
                      <button key={c} onClick={() => setHandle(c)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                          handle === c ? "bg-slate-900 text-white border-slate-900" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >{c}</button>
                    ))}
                  </div>
                </div>
                <Input
                  placeholder="Hoặc nhập tên thương hiệu..."
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  className="border-slate-200 rounded-xl h-10 text-sm"
                />
                <div className={`rounded-xl ${cfg.bg} ${cfg.border} border p-3`}>
                  <p className={`text-xs ${cfg.color} font-medium mb-1`}>AI sẽ phân tích:</p>
                  <ul className={`text-xs ${cfg.color} opacity-80 space-y-0.5`}>
                    <li>• Chiến lược content & tần suất đăng bài</li>
                    <li>• Điểm mạnh / điểm yếu so với HUSSIO</li>
                    <li>• Cơ hội HUSSIO có thể tận dụng</li>
                    <li>• 3 ý tưởng content để vượt trội hơn</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Tab: Trends */}
            {tab === "trends" && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg bg-linear-to-br ${cfg.gradient} flex items-center justify-center`}>
                    <TrendingUp size={14} className="text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-700">Xu hướng hiện tại</p>
                    <p className="text-[11px] text-slate-400">Trending trên {cfg.label}</p>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1.5 block">Ngành hàng</label>
                  <Input
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="border-slate-200 rounded-xl h-10 text-sm"
                  />
                </div>
                <div className={`rounded-xl ${cfg.bg} ${cfg.border} border p-3`}>
                  <p className={`text-xs ${cfg.color} font-medium mb-1`}>AI sẽ cung cấp:</p>
                  <ul className={`text-xs ${cfg.color} opacity-80 space-y-0.5`}>
                    <li>• Top hashtag & trend đang hot</li>
                    <li>• Chủ đề content được tương tác cao</li>
                    <li>• Định dạng content phù hợp nhất</li>
                    <li>• Thời điểm đăng bài tối ưu</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Tab: Ideas */}
            {tab === "ideas" && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg bg-linear-to-br ${cfg.gradient} flex items-center justify-center`}>
                    <Lightbulb size={14} className="text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-700">Ý tưởng content</p>
                    <p className="text-[11px] text-slate-400">Dựa trên xu hướng + đối thủ</p>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1.5 block">Ngành hàng</label>
                  <Input value={industry} onChange={(e) => setIndustry(e.target.value)} className="border-slate-200 rounded-xl h-10 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1.5 block">Đối thủ tham khảo (tuỳ chọn)</label>
                  <Input placeholder="VD: Aristino, Novelty..." value={handle} onChange={(e) => setHandle(e.target.value)} className="border-slate-200 rounded-xl h-10 text-sm" />
                </div>
                <div className={`rounded-xl ${cfg.bg} ${cfg.border} border p-3`}>
                  <p className={`text-xs ${cfg.color} font-medium mb-1`}>AI sẽ tạo ra:</p>
                  <ul className={`text-xs ${cfg.color} opacity-80 space-y-0.5`}>
                    <li>• 10 ý tưởng content độc đáo cho HUSSIO</li>
                    <li>• Hook mạnh cho từng bài</li>
                    <li>• Hashtag phù hợp</li>
                    <li>• Gợi ý format & thời điểm đăng</li>
                  </ul>
                </div>
              </div>
            )}

            {error && <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3">{error}</div>}

            <button
              onClick={handleRun}
              disabled={loading}
              className={`w-full h-12 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
                loading ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                  : `bg-linear-to-r ${cfg.gradient} text-white shadow-lg hover:opacity-90 active:scale-[0.99]`
              }`}
            >
              {loading
                ? <><Loader2 size={16} className="animate-spin" /> Đang phân tích...</>
                : tab === "analyze" ? <><Search size={16} /> Phân tích ngay</>
                : tab === "trends"  ? <><TrendingUp size={16} /> Lấy xu hướng</>
                : <><Zap size={16} /> Tạo ý tưởng</>}
            </button>
          </div>

          {/* RIGHT: Result */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col min-h-[600px]">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-xl bg-linear-to-br ${cfg.gradient} flex items-center justify-center text-base`}>
                  {cfg.emoji}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {tab === "analyze" ? "Phân tích đối thủ" : tab === "trends" ? "Xu hướng & Insights" : "Ý tưởng content"}
                  </p>
                  <p className="text-[11px] text-slate-400">{cfg.label} · {industry}</p>
                </div>
              </div>
              {result && (
                <button onClick={handleCopy}
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-all ${
                    copied ? "bg-emerald-50 text-emerald-600 border-emerald-200" : "border-slate-200 text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  {copied ? <><Check size={11} /> Đã copy!</> : <><Copy size={11} /> Copy</>}
                </button>
              )}
            </div>

            <div className="flex-1 p-5">
              {loading ? (
                <div className="flex flex-col items-center justify-center h-full gap-4">
                  <div className={`w-16 h-16 rounded-2xl bg-linear-to-br ${cfg.gradient} flex items-center justify-center shadow-lg`}>
                    <BarChart2 size={28} className="text-white animate-pulse" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-slate-600">AI đang phân tích dữ liệu...</p>
                    <p className="text-xs text-slate-400 mt-1">Thường mất 10–20 giây</p>
                  </div>
                  <div className="flex gap-1 mt-1">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className={`w-2 h-2 rounded-full ${cfg.bg}`}
                        style={{ animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }} />
                    ))}
                  </div>
                </div>
              ) : result ? (
                <div className="fade-in">
                  <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                    <pre className="whitespace-pre-wrap text-sm text-slate-800 font-sans leading-relaxed">{result}</pre>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                  <div className={`w-20 h-20 rounded-2xl bg-linear-to-br ${cfg.gradient} opacity-10 flex items-center justify-center text-4xl`}>
                    {cfg.emoji}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {tab === "analyze" ? "Chọn đối thủ và nhấn phân tích"
                        : tab === "trends" ? "Nhấn để lấy xu hướng mới nhất"
                        : "Nhấn để tạo ý tưởng content"}
                    </p>
                    <p className="text-xs text-slate-300 mt-1">AI sẽ phân tích dựa trên kiến thức thị trường</p>
                  </div>

                  {/* Feature pills */}
                  <div className="flex flex-wrap gap-2 justify-center mt-2">
                    {["Phân tích đối thủ", "Xu hướng hashtag", "Ý tưởng content", "Thời điểm đăng"].map((f) => (
                      <span key={f} className="px-3 py-1 bg-slate-100 text-slate-400 rounded-full text-xs">{f}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
