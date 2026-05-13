import { useState } from "react"
import { Link } from "react-router-dom"
import { Header } from "@/components/layout/header"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import {
  Sparkles, Copy, RefreshCw, Check, Loader2,
  ChevronRight, TrendingUp, Layers, AlertCircle,
} from "lucide-react"
import { PLATFORMS, CONTENT_TYPES } from "@/lib/constants"
import { PlatformIcon } from "@/components/ui/platform-icon"

type Platform = "facebook" | "tiktok" | "instagram"
type Mode = "single" | "batch"

const platformGradients: Record<Platform, string> = {
  facebook: "from-blue-500 to-blue-700",
  tiktok: "from-pink-500 to-rose-600",
  instagram: "from-purple-500 to-indigo-600",
}

const toneOptions = [
  { label: "Chuyên nghiệp", value: "Chuyên nghiệp và gần gũi", emoji: "💼" },
  { label: "Hài hước", value: "Hài hước và sáng tạo", emoji: "😄" },
  { label: "Cảm hứng", value: "Truyền cảm hứng", emoji: "🔥" },
  { label: "Bán hàng", value: "Quảng cáo, thúc đẩy mua hàng", emoji: "🛒" },
  { label: "Giáo dục", value: "Giáo dục, chia sẻ kiến thức", emoji: "📚" },
]

const BATCH_COUNTS = [3, 5, 7, 10]

export default function GeneratorPage() {
  const [platform, setPlatform] = useState<Platform>("facebook")
  const [contentType, setContentType] = useState("")
  const [topic, setTopic] = useState("")
  const [tone, setTone] = useState("Chuyên nghiệp và gần gũi")
  const [additionalInfo, setAdditionalInfo] = useState("")
  const [useTrends, setUseTrends] = useState(false)
  const [mode, setMode] = useState<Mode>("single")
  const [batchCount, setBatchCount] = useState(5)

  const [result, setResult] = useState("")
  const [batchPosts, setBatchPosts] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState<number | "all" | null>(null)
  const [error, setError] = useState("")

  const contentTypes = CONTENT_TYPES[platform]
  const currentPlatform = PLATFORMS.find((p) => p.value === platform)
  const currentGradient = platformGradients[platform]

  const handleGenerate = async () => {
    if (!topic.trim()) { setError("Vui lòng nhập chủ đề content"); return }
    if (!contentType) { setError("Vui lòng chọn loại content"); return }
    setError(""); setLoading(true); setResult(""); setBatchPosts([])

    try {
      if (mode === "single") {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ platform, contentType, topic, tone, additionalInfo, useTrends }),
        })
        const data = await res.json()
        if (!res.ok) { setError(data.error || "Có lỗi xảy ra"); return }
        setResult(data.result)
      } else {
        const res = await fetch("/api/generate/batch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ platform, contentType, topic, tone, additionalInfo, useTrends, count: batchCount }),
        })
        const data = await res.json()
        if (!res.ok) { setError(data.error || "Có lỗi xảy ra"); return }
        setBatchPosts(data.posts || [])
      }
    } catch {
      setError("Không thể kết nối server.")
    } finally {
      setLoading(false)
    }
  }

  const copyText = async (text: string, key: number | "all") => {
    await navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <Header title="Tạo Content AI" description="Tạo content cho Facebook, TikTok, Instagram" />

      <div className="p-6">
        <div className="max-w-6xl grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-6">

          {/* ── LEFT: Form ── */}
          <div className="space-y-4">

            {/* Mode toggle */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-1.5 flex gap-1">
              <button onClick={() => setMode("single")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  mode === "single" ? "bg-slate-900 text-white shadow-sm" : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                <Sparkles size={14} /> Tạo 1 bài
              </button>
              <button onClick={() => setMode("batch")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  mode === "batch" ? "bg-slate-900 text-white shadow-sm" : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                <Layers size={14} /> Tạo nhiều bài
              </button>
            </div>

            {/* Batch count */}
            {mode === "batch" && (
              <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4">
                <p className="text-xs font-semibold text-amber-700 mb-2">Số bài muốn tạo</p>
                <div className="flex gap-2">
                  {BATCH_COUNTS.map((n) => (
                    <button key={n} onClick={() => setBatchCount(n)}
                      className={`flex-1 py-2 rounded-xl border text-sm font-bold transition-all ${
                        batchCount === n ? "bg-amber-500 text-white border-amber-500" : "border-amber-200 text-amber-600 hover:bg-amber-100"
                      }`}
                    >{n}</button>
                  ))}
                </div>
                <p className="text-[10px] text-amber-500 mt-2">AI sẽ tạo {batchCount} bài với hook và góc độ khác nhau</p>
              </div>
            )}

            {/* Trend toggle */}
            <button onClick={() => setUseTrends(!useTrends)}
              className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                useTrends ? "border-emerald-400 bg-emerald-50" : "border-slate-100 bg-white hover:border-slate-200"
              }`}
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${useTrends ? "bg-emerald-500" : "bg-slate-100"}`}>
                <TrendingUp size={16} className={useTrends ? "text-white" : "text-slate-400"} />
              </div>
              <div className="flex-1 text-left">
                <p className={`text-sm font-semibold ${useTrends ? "text-emerald-700" : "text-slate-700"}`}>
                  Dùng trend thật
                </p>
                <p className={`text-xs ${useTrends ? "text-emerald-600" : "text-slate-400"}`}>
                  {useTrends ? "AI đang dùng dữ liệu đã scrape để tạo content chuẩn trend" : "Bật để AI dùng dữ liệu TikTok/Facebook vừa scrape"}
                </p>
              </div>
              <div className={`w-10 h-6 rounded-full transition-all relative ${useTrends ? "bg-emerald-500" : "bg-slate-200"}`}>
                <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${useTrends ? "left-5" : "left-1"}`} />
              </div>
            </button>

            {useTrends && (
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-2.5 flex items-start gap-2">
                <Check size={13} className="text-emerald-500 mt-0.5 shrink-0" />
                <p className="text-xs text-emerald-700">
                  Context trend đã sẵn sàng. Chưa có? Vào{" "}
                  <Link to="/scraper" className="font-semibold underline">Trend Scraper</Link>{" "}
                  để scrape dữ liệu mới.
                </p>
              </div>
            )}

            {/* Platform */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">1</span>
                <p className="text-sm font-semibold text-slate-700">Chọn nền tảng</p>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {PLATFORMS.map((p) => {
                  const isActive = platform === p.value
                  return (
                    <button key={p.value} onClick={() => { setPlatform(p.value as Platform); setContentType("") }}
                      className={`relative flex flex-col items-center gap-2 p-3.5 rounded-xl border-2 transition-all ${
                        isActive ? "border-blue-500 bg-blue-50" : "border-slate-100 hover:border-slate-200 bg-white"
                      }`}
                    >
                      {isActive && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-blue-500" />}
                      <PlatformIcon platform={p.value as Platform} size="xl"
                        className={isActive ? "text-blue-600" : "text-slate-400"} />
                      <span className={`text-xs font-semibold ${isActive ? "text-blue-700" : "text-slate-600"}`}>{p.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Content type */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">2</span>
                <p className="text-sm font-semibold text-slate-700">Loại content</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {contentTypes.map((type) => (
                  <button key={type.value} onClick={() => setContentType(type.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      contentType === type.value ? "bg-slate-900 text-white border-slate-900" : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >{type.label}</button>
                ))}
              </div>
            </div>

            {/* Topic + tone */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">3</span>
                <p className="text-sm font-semibold text-slate-700">Chủ đề & Thông tin</p>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1.5 block">Chủ đề / Sản phẩm <span className="text-red-400">*</span></label>
                <Input placeholder="VD: Áo sơ mi trắng Premium mới ra mắt..." value={topic}
                  onChange={(e) => setTopic(e.target.value)} className="border-slate-200 rounded-xl h-10 text-sm" />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-2 block">Tone giọng điệu</label>
                <div className="grid grid-cols-5 gap-1.5">
                  {toneOptions.map((t) => (
                    <button key={t.value} onClick={() => setTone(t.value)} title={t.value}
                      className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-all ${
                        tone === t.value ? "border-blue-500 bg-blue-50" : "border-slate-100 hover:border-slate-200"
                      }`}
                    >
                      <span className="text-lg">{t.emoji}</span>
                      <span className={`text-[10px] font-medium leading-tight text-center ${tone === t.value ? "text-blue-700" : "text-slate-500"}`}>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1.5 block">Thêm thông tin (tuỳ chọn)</label>
                <Textarea placeholder="Giá, màu sắc, size, chương trình KM..." value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  className="border-slate-200 rounded-xl text-sm resize-none" rows={3} />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
                <AlertCircle size={14} />{error}
              </div>
            )}

            <button onClick={handleGenerate} disabled={loading}
              className={`w-full h-12 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
                loading ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                  : `bg-linear-to-r ${currentGradient} text-white shadow-lg hover:opacity-90 active:scale-[0.99]`
              }`}
            >
              {loading
                ? <><Loader2 size={16} className="animate-spin" /> Đang tạo...</>
                : mode === "batch"
                  ? <><Layers size={16} /> Tạo {batchCount} bài cùng lúc <ChevronRight size={14} /></>
                  : <><Sparkles size={16} /> Tạo Content với AI <ChevronRight size={14} /></>}
            </button>
          </div>

          {/* ── RIGHT: Result ── */}
          <div className="space-y-4">

            {/* Single result */}
            {mode === "single" && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col">
                <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-xl bg-linear-to-br ${currentGradient} flex items-center justify-center`}>
                      <PlatformIcon platform={platform} size="sm" className="text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Kết quả {useTrends && <span className="text-emerald-600 text-[11px] ml-1">· Trend mode</span>}
                      </p>
                      <p className="text-[11px] text-slate-400">{currentPlatform?.label} · {contentType || "chọn loại content"}</p>
                    </div>
                  </div>
                  {result && (
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={handleGenerate} disabled={loading} className="h-8 text-xs rounded-lg border-slate-200 gap-1.5">
                        <RefreshCw size={11} /> Tạo lại
                      </Button>
                      <Button size="sm" onClick={() => copyText(result, 0)}
                        className={`h-8 text-xs rounded-lg gap-1.5 ${copied === 0 ? "bg-emerald-500 hover:bg-emerald-500" : "bg-slate-900 hover:bg-slate-700"} text-white`}
                      >
                        {copied === 0 ? <><Check size={11} /> Đã copy!</> : <><Copy size={11} /> Copy</>}
                      </Button>
                    </div>
                  )}
                </div>
                <div className="flex-1 p-5 min-h-[500px]">
                  {loading ? (
                    <div className="flex flex-col items-center justify-center h-full gap-3">
                      <div className={`w-14 h-14 rounded-2xl bg-linear-to-br ${currentGradient} flex items-center justify-center shadow-lg`}>
                        <Sparkles size={24} className="text-white animate-pulse" />
                      </div>
                      <p className="text-sm font-medium text-slate-600">AI đang viết content{useTrends ? " chuẩn trend" : ""}...</p>
                      <p className="text-xs text-slate-400">Thường mất 5–15 giây</p>
                    </div>
                  ) : result ? (
                    <div className="fade-in">
                      <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                        <pre className="whitespace-pre-wrap text-sm text-slate-800 font-sans leading-relaxed">{result}</pre>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-300">
                      <div className={`w-16 h-16 rounded-2xl bg-linear-to-br ${currentGradient} opacity-20 flex items-center justify-center`}>
                        <PlatformIcon platform={platform} size="2xl" className="text-white" />
                      </div>
                      <p className="text-sm text-slate-400">Content sẽ xuất hiện ở đây</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Batch results */}
            {mode === "batch" && (
              <div className="space-y-3">
                {loading ? (
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-10 flex flex-col items-center gap-4">
                    <div className={`w-14 h-14 rounded-2xl bg-linear-to-br ${currentGradient} flex items-center justify-center shadow-lg`}>
                      <Layers size={24} className="text-white animate-pulse" />
                    </div>
                    <p className="text-sm font-medium text-slate-600">AI đang tạo {batchCount} bài...</p>
                    <p className="text-xs text-slate-400">Thường mất 20–40 giây</p>
                  </div>
                ) : batchPosts.length > 0 ? (
                  <>
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-700">{batchPosts.length} bài đã tạo</p>
                      <button onClick={() => copyText(batchPosts.join("\n\n---\n\n"), "all")}
                        className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-all ${
                          copied === "all" ? "bg-emerald-50 text-emerald-600 border-emerald-200" : "border-slate-200 text-slate-500 hover:bg-slate-50"
                        }`}
                      >
                        {copied === "all" ? <><Check size={11} /> Đã copy tất cả!</> : <><Copy size={11} /> Copy tất cả</>}
                      </button>
                    </div>
                    {batchPosts.map((post, i) => (
                      <div key={i} className="bg-white rounded-2xl border border-slate-100 shadow-sm">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-50">
                          <div className="flex items-center gap-2">
                            <span className={`w-6 h-6 rounded-lg bg-linear-to-br ${currentGradient} flex items-center justify-center text-white text-[10px] font-bold`}>{i + 1}</span>
                            <span className="text-xs font-medium text-slate-600">Bài {i + 1}</span>
                          </div>
                          <button onClick={() => copyText(post, i)}
                            className={`flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg border transition-all ${
                              copied === i ? "bg-emerald-50 text-emerald-600 border-emerald-200" : "border-slate-200 text-slate-400 hover:bg-slate-50"
                            }`}
                          >
                            {copied === i ? <><Check size={10} /> Copied!</> : <><Copy size={10} /> Copy</>}
                          </button>
                        </div>
                        <div className="p-4">
                          <pre className="whitespace-pre-wrap text-xs text-slate-700 font-sans leading-relaxed">{post}</pre>
                        </div>
                      </div>
                    ))}
                  </>
                ) : (
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-10 flex flex-col items-center gap-3 text-slate-300">
                    <Layers size={32} className="opacity-30" />
                    <p className="text-sm text-slate-400">Nhấn "Tạo {batchCount} bài" để bắt đầu</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
