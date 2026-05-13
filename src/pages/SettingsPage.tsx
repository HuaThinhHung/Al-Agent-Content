import { useEffect, useState } from "react"
import { Header } from "@/components/layout/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Check, Zap } from "lucide-react"

interface BrandSettings {
  brandName: string
  products: string
  segment: string
  targetCustomer: string
  toneOfVoice: string
  description: string
  website: string
  priceRange: string
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<BrandSettings>({
    brandName: "", products: "", segment: "", targetCustomer: "",
    toneOfVoice: "", description: "", website: "", priceRange: "",
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetch("/api/settings").then((r) => r.json()).then(setSettings).catch(() => {})
  }, [])

  const handleSave = async () => {
    setSaving(true); setSaved(false)
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    })
    setSaving(false); setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const field = (key: keyof BrandSettings, label: string, placeholder: string, multiline = false) => (
    <div key={key}>
      <label className="text-xs text-slate-500 mb-1.5 block">{label}</label>
      {multiline ? (
        <Textarea value={settings[key]} onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
          placeholder={placeholder} className="border-slate-200 text-sm resize-none rounded-xl" rows={3} />
      ) : (
        <Input value={settings[key]} onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
          placeholder={placeholder} className="border-slate-200 rounded-xl h-10 text-sm" />
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50/50">
      <Header title="Cài đặt" description="Cấu hình thông tin thương hiệu cho AI" />

      <div className="p-6 max-w-2xl space-y-5">
        {/* Brand info */}
        <Card className="border-0 shadow-sm rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-slate-700">Thông tin thương hiệu</CardTitle>
            <p className="text-xs text-slate-400">AI sẽ dùng thông tin này để tạo content phù hợp thương hiệu của bạn</p>
          </CardHeader>
          <CardContent className="space-y-4">
            {field("brandName", "Tên thương hiệu", "VD: HUSSIO")}
            {field("products", "Sản phẩm chính", "VD: Áo sơ mi, vest, quần tây nam công sở")}
            {field("segment", "Phân khúc thị trường", "VD: Mid-range đến Premium")}
            {field("targetCustomer", "Khách hàng mục tiêu", "VD: Nam 22-40 tuổi, dân văn phòng Việt Nam")}
            {field("priceRange", "Khoảng giá", "VD: 500.000 – 2.000.000 VNĐ")}
            {field("website", "Website", "VD: hussio.vn")}
            {field("toneOfVoice", "Tone of Voice", "VD: Chuyên nghiệp nhưng gần gũi, tự tin")}
            {field("description", "Mô tả thương hiệu (cho AI)", "Mô tả chi tiết về thương hiệu, phong cách, giá trị cốt lõi...", true)}
          </CardContent>
        </Card>

        {/* AI config */}
        <Card className="border-0 shadow-sm rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-slate-700">Cài đặt AI</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-xs text-slate-500 mb-1.5 block">Model AI đang dùng</label>
              <div className="flex items-center gap-2.5 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="w-7 h-7 rounded-lg bg-blue-500 flex items-center justify-center">
                  <Zap size={13} className="text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800">Claude Sonnet 4.6</p>
                  <p className="text-[11px] text-slate-400">claude-sonnet-4-6 · Anthropic</p>
                </div>
                <span className="ml-auto flex items-center gap-1 text-[11px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Active
                </span>
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1.5 block">Anthropic API Key</label>
              <Input type="password" value="••••••••••••••••••••••••" disabled
                className="border-slate-200 bg-slate-50 rounded-xl h-10 text-sm" />
              <p className="text-xs text-slate-400 mt-1">Được cấu hình trong file <code className="bg-slate-100 px-1 rounded">.env.local</code> — chỉ dùng phía server, không lộ ra browser.</p>
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1.5 block">Apify API Key</label>
              <Input type="password" value="••••••••••••••••••••••••" disabled
                className="border-slate-200 bg-slate-50 rounded-xl h-10 text-sm" />
              <p className="text-xs text-slate-400 mt-1">Dùng cho Trend Scraper (TikTok, Facebook, Instagram).</p>
            </div>
          </CardContent>
        </Card>

        {/* Save button */}
        <button onClick={handleSave} disabled={saving}
          className={`w-full h-11 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
            saved ? "bg-emerald-500 text-white" : saving ? "bg-slate-200 text-slate-400 cursor-not-allowed" : "bg-slate-900 hover:bg-slate-700 text-white shadow-lg"
          }`}
        >
          {saved ? <><Check size={15} /> Đã lưu!</> : saving ? "Đang lưu..." : "Lưu cài đặt"}
        </button>

        <p className="text-xs text-slate-400 text-center">
          Thay đổi sẽ có hiệu lực ngay với lần tạo content tiếp theo.
        </p>
      </div>
    </div>
  )
}
