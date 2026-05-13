import { Link, useLocation } from "react-router-dom"
import {
  LayoutDashboard,
  Sparkles,
  Search,
  TrendingUp,
  Calendar,
  History,
  Settings,
  Zap,
  DatabaseZap,
} from "lucide-react"
import { cn } from "@/lib/utils"

const mainNav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/generator", label: "Tạo Content", icon: Sparkles },
  { href: "/scraper", label: "Trend Scraper", icon: DatabaseZap },
  { href: "/social", label: "Social Intelligence", icon: TrendingUp },
  { href: "/competitor", label: "Phân tích đối thủ", icon: Search },
]

const toolsNav = [
  { href: "/calendar", label: "Lịch content", icon: Calendar },
  { href: "/history", label: "Lịch sử", icon: History },
]

const bottomNav = [
  { href: "/settings", label: "Cài đặt", icon: Settings },
]

function NavItem({ href, label, icon: Icon }: { href: string; label: string; icon: React.ElementType }) {
  const { pathname } = useLocation()
  const isActive = pathname === href || pathname.startsWith(href + "/")

  return (
    <Link
      to={href}
      className={cn(
        "group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150",
        isActive
          ? "bg-white/10 text-white shadow-sm"
          : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
      )}
    >
      <span className={cn(
        "flex items-center justify-center w-8 h-8 rounded-lg transition-all",
        isActive
          ? "bg-blue-500 text-white shadow-lg shadow-blue-500/30"
          : "bg-white/5 text-slate-400 group-hover:bg-white/10 group-hover:text-slate-200"
      )}>
        <Icon size={16} />
      </span>
      <span className="flex-1">{label}</span>
      {isActive && <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />}
    </Link>
  )
}

function NavSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-0.5">
      <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
        {label}
      </p>
      {children}
    </div>
  )
}

export function Sidebar() {
  return (
    <aside className="w-64 flex flex-col h-screen fixed left-0 top-0 z-40 bg-[#0f172a] border-r border-white/5">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="relative w-9 h-9 rounded-xl bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30 shrink-0">
            <span className="text-white font-black text-base tracking-tight">H</span>
          </div>
          <div>
            <p className="font-bold text-white text-sm tracking-wide">HUSSIO</p>
            <p className="text-[11px] text-slate-400 mt-0.5">AI Content Manager</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <NavSection label="Tổng quan">
          {mainNav.map((item) => <NavItem key={item.href} {...item} />)}
        </NavSection>
        <NavSection label="Công cụ">
          {toolsNav.map((item) => <NavItem key={item.href} {...item} />)}
        </NavSection>
      </nav>

      {/* AI Status */}
      <div className="px-3 pb-3">
        <div className="rounded-xl bg-linear-to-r from-blue-600/20 to-indigo-600/20 border border-white/10 p-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <Zap size={14} className="text-blue-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">Claude Sonnet 4.6</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
                <span className="text-[11px] text-emerald-400">Sẵn sàng</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Nav */}
      <div className="px-3 pb-4 border-t border-white/5 pt-3">
        {bottomNav.map((item) => <NavItem key={item.href} {...item} />)}
      </div>
    </aside>
  )
}
