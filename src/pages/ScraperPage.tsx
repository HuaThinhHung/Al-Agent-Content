import { useState } from "react"
import { Header } from "@/components/layout/header"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Loader2, Search, TrendingUp, BarChart2,
  Check, ChevronRight, RefreshCw, Zap,
} from "lucide-react"
import { PlatformIcon } from "@/components/ui/platform-icon"

type Platform = "tiktok" | "facebook" | "instagram"

const PLATFORM_CONFIG: Record<Platform, { label: string; color: string; badge: string }> = {
  tiktok:    { label: "TikTok",    color: "text-pink-600",   badge: "bg-pink-100 text-pink-700" },
  facebook:  { label: "Facebook",  color: "text-blue-600",   badge: "bg-blue-100 text-blue-700" },
  instagram: { label: "Instagram", color: "text-purple-600", badge: "bg-purple-100 text-purple-700" },
}

// ── Hashtag groups (TikTok & Instagram) ──────────────────────────────────────
const TIKTOK_HASHTAG_GROUPS = [
  { label: "Xu hướng chung", tags: ["thoidangnam", "mensfashionvn", "menswear", "outfitoftheday", "ootd"] },
  { label: "Sản phẩm",       tags: ["vestnam", "aosominam", "aokhoac", "quantatnam", "phukiennam"] },
  { label: "Phong cách",     tags: ["congso", "smartcasual", "phoidonam", "mensstyle", "fashionnam"] },
  { label: "Thương hiệu VN", tags: ["aristino", "novelty", "manhattan", "hussio", "remen"] },
]
const IG_HASHTAG_GROUPS = [
  { label: "Xu hướng chung", tags: ["mensfashion", "ootd", "menswear", "fashionvietnam", "mensstyle"] },
  { label: "Sản phẩm",       tags: ["vestnam", "aosominam", "mensuit", "mensshirt", "menspolo"] },
  { label: "Phong cách",     tags: ["officewear", "smartcasual", "mensootd", "congso", "workwear"] },
  { label: "Thương hiệu VN", tags: ["aristino", "novelty", "hussio", "remen", "owenvietnam"] },
]

// ── Facebook pages ────────────────────────────────────────────────────────────
const FB_PAGES = [
  { label: "Aristino",   url: "https://www.facebook.com/aristino",        note: "Đối thủ lớn nhất" },
  { label: "Novelty",    url: "https://www.facebook.com/novelty.vn",       note: "Công sở cao cấp" },
  { label: "Manhattan",  url: "https://www.facebook.com/manhattanvietnam", note: "Vest & sơ mi" },
  { label: "Owen",       url: "https://www.facebook.com/owenvietnam",      note: "Phổ thông - trẻ" },
  { label: "REMEN",      url: "https://www.facebook.com/remen.vn",         note: "Vest trendy" },
  { label: "NEK",        url: "https://www.facebook.com/nekshirt",         note: "Sơ mi công sở" },
  { label: "Adam Store", url: "https://www.facebook.com/adamstorevn",      note: "Streetwear nam" },
  { label: "Cavali",     url: "https://www.facebook.com/cavalivietnam",    note: "May đo cao cấp" },
]

// ── Instagram profiles ────────────────────────────────────────────────────────
const IG_PROFILES = [
  { label: "Aristino",   username: "aristino_official", note: "Đối thủ lớn nhất" },
  { label: "Novelty",    username: "novelty.vn",        note: "Công sở cao cấp" },
  { label: "Manhattan",  username: "manhattan.vietnam", note: "Vest & sơ mi" },
  { label: "Owen",       username: "owenvietnam",       note: "Phổ thông - trẻ" },
  { label: "REMEN",      username: "remen.vn",          note: "Vest trendy" },
  { label: "HUSSIO",     username: "hussio_official",   note: "Thương hiệu của bạn" },
]

interface ScrapedPost {
  text: string
  hashtags: string[]
  engagement: number
  url?: string
  author?: string
}

export default function ScraperPage() {
  const [platform, setPlatform] = useState<Platform>("tiktok")
  const [hashtags, setHashtags] = useState<string[]>(["vestnam", "thoidangnam", "congso", "mensfashionvn"])
  const [igHashtags, setIgHashtags] = useState<string[]>(["mensfashion", "vestnam", "officewear", "ootd"])
  const [hashtagInput, setHashtagInput] = useState("")
  const [fbUrl, setFbUrl] = useState("")
  const [igMode, setIgMode] = useState<"hashtag" | "profile">("hashtag")
  const [igUsername, setIgUsername] = useState("")

  const [posts, setPosts] = useState<ScrapedPost[]>([])
  const [analysis, setAnalysis] = useState("")
  const [contextId, setContextId] = useState("")
  const [loading, setLoading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState("")
  const [step, setStep] = useState<"idle" | "scraping" | "done">("idle")

  const activeHashtags = platform === "instagram" ? igHashtags : hashtags
  const setActiveHashtags = platform === "instagram" ? setIgHashtags : setHashtags
  const hashtagGroups = platform === "instagram" ? IG_HASHTAG_GROUPS : TIKTOK_HASHTAG_GROUPS

  const addHashtag = (tag: string) => {
    const clean = tag.replace(/^#/, "").trim()
    if (clean && !activeHashtags.includes(clean)) setActiveHashtags([...activeHashtags, clean])
    setHashtagInput("")
  }

  const handleScrape = async () => {
    setError(""); setLoading(true); setStep("scraping")
    setPosts([]); setAnalysis(""); setSaved(false)
    try {
      let endpoint = "/api/scraper/tiktok"
      let body: Record<string, unknown> = {}

      if (platform === "tiktok") {
        endpoint = "/api/scraper/tiktok"
        body = { hashtags }
      } else if (platform === "facebook") {
        endpoint = "/api/scraper/facebook"
        body = { pageUrl: fbUrl }
      } else {
        endpoint = "/api/scraper/instagram"
        body = igMode === "hashtag" ? { hashtags: igHashtags } : { username: igUsername }
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || "Lỗi scrape"); return }
      setPosts(data.posts || [])
      setContextId(data.id)
      setStep("done")
    } catch {
      setError("Không thể kết nối server.")
    } finally {
      setLoading(false)
    }
  }

  const handleAnalyze = async () => {
    if (!contextId) return
    setAnalyzing(true); setAnalysis("")
    try {
      const res = await fetch("/api/scraper/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contextId }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      setAnalysis(data.analysis)
      setSaved(true)
    } catch {
      setError("Lỗi khi phân tích.")
    } finally {
      setAnalyzing(false)
    }
  }

  const isDisabled = loading ||
    (platform === "facebook" && !fbUrl) ||
    (platform === "instagram" && igMode === "profile" && !igUsername)

  const topHashtags = posts
    .flatMap((p) => p.hashtags)
    .reduce<Record<string, number>>((acc, tag) => { acc[tag] = (acc[tag] || 0) + 1; return acc }, {})
  const sortedTags = Object.entries(topHashtags).sort(([, a], [, b]) => b - a).slice(0, 12)

  const cfg = PLATFORM_CONFIG[platform]

  return (
    <div className="min-h-screen bg-slate-50/50">
      <Header title="Trend Scraper" description="Lấy dữ liệu thật từ TikTok, Facebook & Instagram để tạo content chuẩn trend" />

      <div className="p-6 max-w-7xl space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6">

          {/* ── LEFT: Controls ── */}
          <div className="space-y-4">

            {/* Platform selector */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <p className="text-sm font-semibold text-slate-700 mb-3">Chọn nền tảng</p>
              <div className="grid grid-cols-3 gap-2">
                {(["tiktok", "facebook", "instagram"] as Platform[]).map((p) => (
                  <button key={p} onClick={() => { setPlatform(p); setPosts([]); setAnalysis(""); setStep("idle"); setError("") }}
                    className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 font-medium text-xs transition-all ${
                      platform === p ? "border-blue-500 bg-blue-50" : "border-slate-100 text-slate-500 hover:border-slate-200"
                    }`}
                  >
                    <PlatformIcon platform={p} size="lg"
                      className={platform === p ? PLATFORM_CONFIG[p].color : "text-slate-400"} />
                    <span className={platform === p ? PLATFORM_CONFIG[p].color : "text-slate-500"}>
                      {PLATFORM_CONFIG[p].label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* TikTok: hashtags */}
            {platform === "tiktok" && (
              <HashtagPanel
                hashtags={activeHashtags}
                setHashtags={setActiveHashtags}
                groups={hashtagGroups}
                input={hashtagInput}
                setInput={setHashtagInput}
                onAdd={addHashtag}
              />
            )}

            {/* Facebook: page URL */}
            {platform === "facebook" && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-3">
                <p className="text-sm font-semibold text-slate-700">Trang Facebook cần scrape</p>
                <p className="text-xs text-slate-400">Chọn nhanh đối thủ:</p>
                <div className="space-y-1.5">
                  {FB_PAGES.map((p) => (
                    <button key={p.label} onClick={() => setFbUrl(p.url)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-sm transition-all ${
                        fbUrl === p.url ? "border-blue-500 bg-blue-50 text-blue-700" : "border-slate-100 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <div className="text-left">
                        <span className="font-medium block">{p.label}</span>
                        <span className="text-[10px] text-slate-400">{p.note}</span>
                      </div>
                      <span className="text-[10px] text-slate-300 shrink-0 ml-2">{p.url.replace("https://www.facebook.com/", "")}</span>
                    </button>
                  ))}
                </div>
                <Input placeholder="Hoặc nhập URL trang Facebook..." value={fbUrl}
                  onChange={(e) => setFbUrl(e.target.value)}
                  className="border-slate-200 rounded-xl h-9 text-sm" />
              </div>
            )}

            {/* Instagram: hashtag or profile */}
            {platform === "instagram" && (
              <div className="space-y-3">
                {/* Mode toggle */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-1.5 flex gap-1">
                  <button onClick={() => setIgMode("hashtag")}
                    className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${
                      igMode === "hashtag" ? "bg-slate-900 text-white shadow-sm" : "text-slate-500 hover:bg-slate-50"
                    }`}
                  >Theo hashtag</button>
                  <button onClick={() => setIgMode("profile")}
                    className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${
                      igMode === "profile" ? "bg-slate-900 text-white shadow-sm" : "text-slate-500 hover:bg-slate-50"
                    }`}
                  >Theo trang (profile)</button>
                </div>

                {igMode === "hashtag" && (
                  <HashtagPanel
                    hashtags={activeHashtags}
                    setHashtags={setActiveHashtags}
                    groups={hashtagGroups}
                    input={hashtagInput}
                    setInput={setHashtagInput}
                    onAdd={addHashtag}
                  />
                )}

                {igMode === "profile" && (
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-3">
                    <p className="text-sm font-semibold text-slate-700">Trang Instagram cần scrape</p>
                    <p className="text-xs text-slate-400">Chọn nhanh đối thủ:</p>
                    <div className="space-y-1.5">
                      {IG_PROFILES.map((p) => (
                        <button key={p.username} onClick={() => setIgUsername(p.username)}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-sm transition-all ${
                            igUsername === p.username ? "border-purple-500 bg-purple-50 text-purple-700" : "border-slate-100 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <div className="text-left">
                            <span className="font-medium block">{p.label}</span>
                            <span className="text-[10px] text-slate-400">{p.note}</span>
                          </div>
                          <span className="text-[10px] text-slate-300 shrink-0 ml-2">@{p.username}</span>
                        </button>
                      ))}
                    </div>
                    <Input placeholder="Hoặc nhập username Instagram..." value={igUsername}
                      onChange={(e) => setIgUsername(e.target.value.replace(/^@/, ""))}
                      className="border-slate-200 rounded-xl h-9 text-sm"
                      prefix="@" />
                  </div>
                )}
              </div>
            )}

            {/* Info box */}
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
              <p className="text-xs text-blue-700 font-medium mb-1.5 flex items-center gap-1.5">
                <PlatformIcon platform={platform} size="xs" />
                {cfg.label} sẽ lấy:
              </p>
              <ul className="text-xs text-blue-600 space-y-0.5">
                <li>• 20 bài đang viral nhất</li>
                <li>• Caption đầy đủ + hashtag</li>
                <li>• Lượt tương tác (like, view, comment)</li>
                <li>• AI phân tích pattern & trend</li>
              </ul>
              <p className="text-[10px] text-blue-400 mt-2">⏱ Mất khoảng 1-2 phút để scrape</p>
            </div>

            {error && <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3">{error}</div>}

            <button onClick={handleScrape} disabled={isDisabled}
              className={`w-full h-12 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
                isDisabled ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                  : "bg-linear-to-r from-slate-800 to-slate-900 text-white shadow-lg hover:opacity-90 active:scale-[0.99]"
              }`}
            >
              {loading
                ? <><Loader2 size={16} className="animate-spin" /> Đang scrape...</>
                : step === "done"
                  ? <><RefreshCw size={16} /> Scrape lại</>
                  : <><Search size={16} /> Bắt đầu Scrape <ChevronRight size={14} /></>}
            </button>
          </div>

          {/* ── RIGHT: Results ── */}
          <div className="space-y-4">
            {step === "scraping" && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-10 flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-linear-to-br from-slate-800 to-slate-900 flex items-center justify-center shadow-lg">
                  <BarChart2 size={28} className="text-white animate-pulse" />
                </div>
                <div className="text-center">
                  <p className="font-semibold text-slate-700">Đang thu thập dữ liệu thật...</p>
                  <p className="text-sm text-slate-400 mt-1">Apify đang scrape {cfg.label}</p>
                  <p className="text-xs text-slate-300 mt-1">Quá trình mất 1-2 phút, vui lòng chờ</p>
                </div>
                <div className="flex gap-1.5 mt-2">
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} className="w-2 h-2 rounded-full bg-slate-300"
                      style={{ animation: `pulse 1.4s ease-in-out ${i * 0.2}s infinite` }} />
                  ))}
                </div>
              </div>
            )}

            {step === "done" && posts.length > 0 && (
              <>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
                    <p className="text-2xl font-bold text-slate-900">{posts.length}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Bài đã scrape</p>
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
                    <p className="text-2xl font-bold text-slate-900">{sortedTags.length}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Hashtag độc nhất</p>
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
                    <p className="text-2xl font-bold text-slate-900">
                      {posts.reduce((s, p) => s + p.engagement, 0) > 0
                        ? `${(posts.reduce((s, p) => s + p.engagement, 0) / posts.length / 1000).toFixed(0)}K`
                        : "—"}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Engagement TB</p>
                  </div>
                </div>

                {sortedTags.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                    <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                      <TrendingUp size={15} className="text-blue-500" /> Hashtag đang hot
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {sortedTags.map(([tag, count]) => (
                        <span key={tag} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                          <span className="font-semibold text-slate-700">#{tag}</span>
                          <span className="text-slate-400">{count}×</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {!analysis && (
                  <button onClick={handleAnalyze} disabled={analyzing}
                    className={`w-full h-12 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
                      analyzing ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                        : "bg-linear-to-r from-blue-600 to-indigo-600 text-white shadow-lg hover:opacity-90"
                    }`}
                  >
                    {analyzing
                      ? <><Loader2 size={16} className="animate-spin" /> Claude đang phân tích...</>
                      : <><Zap size={16} /> Phân tích trend với AI</>}
                  </button>
                )}

                {analysis && (
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                        <Zap size={14} className="text-blue-500" /> Kết quả phân tích AI
                      </p>
                      {saved && (
                        <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                          <Check size={11} /> Đã lưu vào context
                        </span>
                      )}
                    </div>
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                      <pre className="whitespace-pre-wrap text-sm text-slate-800 font-sans leading-relaxed">{analysis}</pre>
                    </div>
                    <p className="text-xs text-emerald-600 mt-3 flex items-center gap-1.5">
                      <Check size={11} />
                      Context đã lưu — vào <strong>Tạo Content</strong> và bật <strong>"Dùng trend thật"</strong>
                    </p>
                  </div>
                )}
              </>
            )}

            {step === "idle" && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-10 flex flex-col items-center gap-4">
                <div className="w-20 h-20 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center">
                  <PlatformIcon platform={platform} size="2xl" className="text-slate-300" />
                </div>
                <div className="text-center">
                  <p className="text-sm text-slate-400 font-medium">Chưa có dữ liệu</p>
                  <p className="text-xs text-slate-300 mt-1">Cấu hình bên trái và nhấn Bắt đầu Scrape</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Post list ── */}
        {posts.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <p className="text-sm font-semibold text-slate-700 mb-4">{posts.length} bài vừa scrape</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-1">
              {posts.map((post, i) => (
                <div key={i} className="border border-slate-100 rounded-xl p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <Badge variant="secondary" className={`text-[10px] shrink-0 ${cfg.badge}`}>
                      {cfg.label}{post.author && ` · @${post.author}`}
                    </Badge>
                    <span className="text-xs text-slate-400 shrink-0">
                      {post.engagement > 0 ? `${(post.engagement / 1000).toFixed(1)}K` : "—"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">{post.text || "(Không có caption)"}</p>
                  {post.hashtags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {post.hashtags.slice(0, 5).map((tag) => (
                        <span key={tag} className="text-[10px] text-blue-500">#{tag}</span>
                      ))}
                      {post.hashtags.length > 5 && <span className="text-[10px] text-slate-300">+{post.hashtags.length - 5}</span>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Reusable hashtag panel ────────────────────────────────────────────────────
function HashtagPanel({
  hashtags, setHashtags, groups, input, setInput, onAdd,
}: {
  hashtags: string[]
  setHashtags: (t: string[]) => void
  groups: { label: string; tags: string[] }[]
  input: string
  setInput: (s: string) => void
  onAdd: (tag: string) => void
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-3">
      <p className="text-sm font-semibold text-slate-700">Hashtag cần scrape</p>
      <div className="flex flex-wrap gap-1.5">
        {hashtags.map((tag) => (
          <span key={tag} className="flex items-center gap-1 px-2.5 py-1 bg-slate-900 text-white rounded-lg text-xs font-medium">
            #{tag}
            <button onClick={() => setHashtags(hashtags.filter((h) => h !== tag))} className="opacity-60 hover:opacity-100 ml-0.5">×</button>
          </span>
        ))}
      </div>
      <p className="text-xs text-slate-400 mb-1">Thêm nhanh theo nhóm:</p>
      <div className="space-y-2">
        {groups.map((group) => {
          const available = group.tags.filter((h) => !hashtags.includes(h))
          if (available.length === 0) return null
          return (
            <div key={group.label}>
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">{group.label}</p>
              <div className="flex flex-wrap gap-1.5">
                {available.map((tag) => (
                  <button key={tag} onClick={() => onAdd(tag)}
                    className="px-2.5 py-1 border border-slate-200 text-slate-500 rounded-lg text-xs hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all">
                    +#{tag}
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
      <div className="flex gap-2">
        <Input placeholder="Nhập hashtag..." value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onAdd(input)}
          className="border-slate-200 rounded-xl h-9 text-sm flex-1" />
        <button onClick={() => onAdd(input)} className="px-3 h-9 bg-slate-900 text-white rounded-xl text-xs font-medium">Thêm</button>
      </div>
    </div>
  )
}
