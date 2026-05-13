import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { DashboardLayout } from "@/components/layout/DashboardLayout"
import DashboardPage from "./pages/DashboardPage"
import GeneratorPage from "./pages/GeneratorPage"
import CompetitorPage from "./pages/CompetitorPage"
import HistoryPage from "./pages/HistoryPage"
import SettingsPage from "./pages/SettingsPage"
import CalendarPage from "./pages/CalendarPage"
import SocialPage from "./pages/SocialPage"
import ScraperPage from "./pages/ScraperPage"

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/generator" element={<GeneratorPage />} />
          <Route path="/scraper" element={<ScraperPage />} />
          <Route path="/competitor" element={<CompetitorPage />} />
          <Route path="/social" element={<SocialPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
