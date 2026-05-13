import { Bell, ChevronRight, Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLocation } from "react-router-dom"

const routeLabels: Record<string, string> = {
  dashboard: "Dashboard",
  generator: "Tạo Content",
  competitor: "Phân tích đối thủ",
  social: "Social Intelligence",
  calendar: "Lịch content",
  history: "Lịch sử",
  settings: "Cài đặt",
}

interface HeaderProps {
  title: string
  description?: string
}

export function Header({ title, description }: HeaderProps) {
  const { pathname } = useLocation()
  const segment = pathname.split("/").filter(Boolean)[0] ?? "dashboard"
  const label = routeLabels[segment] ?? title

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-100">
      <div className="px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 shrink-0">
            <Home size={12} />
            <ChevronRight size={10} />
            <span className="text-slate-500 font-medium">{label}</span>
          </div>
          {description && (
            <>
              <span className="text-slate-200 hidden md:block">·</span>
              <p className="text-xs text-slate-400 truncate hidden md:block">{description}</p>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="relative h-9 w-9 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl"
          >
            <Bell size={16} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full border-2 border-white" />
          </Button>

          <div className="flex items-center gap-2.5 pl-3 border-l border-slate-100">
            <div className="w-8 h-8 rounded-xl bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-sm">
              <span className="text-white text-xs font-bold">H</span>
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-800 leading-none">HUSSIO</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Admin</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
