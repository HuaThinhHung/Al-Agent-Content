import { Outlet } from "react-router-dom"
import { Sidebar } from "./sidebar"

export function DashboardLayout() {
  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 ml-64 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
