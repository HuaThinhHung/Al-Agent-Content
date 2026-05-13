import { useState } from "react"
import { Header } from "@/components/layout/header"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Search, Loader2, Lightbulb, Target } from "lucide-react"

const knownCompetitors = ["Aristino", "Manhattan", "Novelty", "Dandi", "Adam Store", "Owen"]
const analysisTypes = [
  { value: "Toàn diện", emoji: "🔍" },
  { value: "Content & Social Media", emoji: "📱" },
  { value: "Điểm mạnh / Điểm yếu", emoji: "⚖️" },
  { value: "Cơ hội thị trường", emoji: "🎯" },
]

export default function CompetitorPage() {
  const [competitorName, setCompetitorName] = useState("")
  const [competitorInfo, setCompetitorInfo] = useState("")
  const [analysisType, setAnalysisType] = useState("Toàn diện")
  const [result, setResult] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleAnalyze = async () => {
    if (!competitorName.trim()) { setError("Vui lòng nhập tên đối thủ"); return }
    setError(""); setLoading(true); setResult("")
    try {
      const res = await fetch("/api/competitor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ competitorName, competitorInfo, analysisType }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || "Có lỗi xảy ra"); return }
      setResult(data.result)
    } catch {
      setError("Không thể kết nối server. Hãy chắc chắn server đang chạy.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <Header title="Phân tích đối thủ" description="Phân tích chiến lược content và thị trường" />

      <div className="p-6">
        <div className="max-w-6xl grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6">

          {/* LEFT */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <p className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <Target size={16} className="text-slate-500" />Đối thủ cần phân tích
              </p>
              <div className="mb-4">
                <p className="text-xs text-slate-400 mb-2">Chọn nhanh:</p>
                <div className="flex flex-wrap gap-2">
                  {knownCompetitors.map((c) => (
                    <button key={c} onClick={() => setCompetitorName(c)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                        competitorName === c ? "bg-slate-900 text-white border-slate-900" : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >{c}</button>
                  ))}
                </div>
              </div>
              <Input placeholder="Hoặc nhập tên thương hiệu bất kỳ..." value={competitorName}
                onChange={(e) => setCompetitorName(e.target.value)} className="border-slate-200 rounded-xl h-10 text-sm" />
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <p className="text-sm font-semibold text-slate-700 mb-3">Loại phân tích</p>
              <div className="grid grid-cols-2 gap-2">
                {analysisTypes.map((type) => (
                  <button key={type.value} onClick={() => setAnalysisType(type.value)}
                    className={`flex items-center gap-2.5 px-3 py-3 rounded-xl border text-left transition-all ${
                      analysisType === type.value ? "border-slate-900 bg-slate-900 text-white" : "border-slate-100 text-slate-600 hover:border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-base">{type.emoji}</span>
                    <span className="text-xs font-medium leading-tight">{type.value}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <p className="text-sm font-semibold text-slate-700 mb-1">Thông tin về đối thủ</p>
              <p className="text-xs text-slate-400 mb-3">Tùy chọn — càng nhiều AI càng chính xác</p>
              <Textarea placeholder="VD: Bán áo sơ mi 400–800k, fanpage 100k followers..."
                value={competitorInfo} onChange={(e) => setCompetitorInfo(e.target.value)}
                className="border-slate-200 rounded-xl text-sm resize-none" rows={4} />
            </div>

            <div className="bg-blue-50 rounded-2xl border border-blue-100 p-4 flex gap-3">
              <Lightbulb size={15} className="text-blue-500 mt-0.5 shrink-0" />
              <p className="text-xs text-blue-700 leading-relaxed">
                AI sẽ phân tích dựa trên kiến thức thị trường thời trang nam Việt Nam để đưa ra chiến lược phù hợp cho HUSSIO.
              </p>
            </div>

            {error && <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3">{error}</div>}

            <button onClick={handleAnalyze} disabled={loading}
              className={`w-full h-12 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
                loading ? "bg-slate-200 text-slate-400 cursor-not-allowed" : "bg-linear-to-r from-slate-800 to-slate-900 text-white shadow-lg hover:opacity-90 active:scale-[0.99]"
              }`}
            >
              {loading ? <><Loader2 size={16} className="animate-spin" /> Đang phân tích...</> : <><Search size={16} /> Phân tích ngay</>}
            </button>
          </div>

          {/* RIGHT */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center">
                  <Search size={14} className="text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Kết quả phân tích</p>
                  <p className="text-[11px] text-slate-400">{competitorName ? `${competitorName} · ${analysisType}` : "Chưa chọn đối thủ"}</p>
                </div>
              </div>
              {result && (
                <button onClick={() => navigator.clipboard.writeText(result)}
                  className="text-xs text-slate-500 hover:text-slate-700 border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-all">
                  Copy kết quả
                </button>
              )}
            </div>

            <div className="flex-1 p-5 min-h-[500px]">
              {loading ? (
                <div className="flex flex-col items-center justify-center h-full gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-slate-900 flex items-center justify-center shadow-lg">
                    <Search size={22} className="text-white animate-pulse" />
                  </div>
                  <p className="text-sm font-medium text-slate-600">AI đang phân tích {competitorName}...</p>
                  <p className="text-xs text-slate-400">Thường mất 10–20 giây</p>
                </div>
              ) : result ? (
                <div className="fade-in">
                  <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                    <pre className="whitespace-pre-wrap text-sm text-slate-800 font-sans leading-relaxed">{result}</pre>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
                    <Search size={24} className="text-slate-300" />
                  </div>
                  <p className="text-sm text-slate-400">Chưa có kết quả</p>
                  <p className="text-xs text-slate-300">Chọn đối thủ và nhấn phân tích</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
