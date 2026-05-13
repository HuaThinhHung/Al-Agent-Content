export const PLATFORMS = [
  { value: "facebook", label: "Facebook", icon: "📘" },
  { value: "tiktok", label: "TikTok", icon: "🎵" },
  { value: "instagram", label: "Instagram", icon: "📸" },
] as const

export const CONTENT_TYPES = {
  facebook: [
    { value: "post", label: "Bài đăng thông thường" },
    { value: "product_showcase", label: "Giới thiệu sản phẩm" },
    { value: "promotion", label: "Khuyến mãi / Sale" },
    { value: "story", label: "Story / Reels" },
    { value: "engagement", label: "Tương tác (hỏi đáp, poll)" },
  ],
  tiktok: [
    { value: "script", label: "Script video ngắn" },
    { value: "trend", label: "Bắt trend / Hashtag challenge" },
    { value: "review", label: "Review sản phẩm" },
    { value: "ootd", label: "OOTD / Outfit of the day" },
    { value: "tips", label: "Tips phối đồ công sở" },
  ],
  instagram: [
    { value: "caption", label: "Caption ảnh sản phẩm" },
    { value: "reels", label: "Reels caption" },
    { value: "story", label: "Story" },
    { value: "carousel", label: "Carousel post" },
    { value: "lifestyle", label: "Lifestyle / Behind the scenes" },
  ],
} as const

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
  { href: "/generator", label: "Tạo Content", icon: "Sparkles" },
  { href: "/competitor", label: "Phân tích đối thủ", icon: "Search" },
  { href: "/calendar", label: "Lịch content", icon: "Calendar" },
  { href: "/history", label: "Lịch sử", icon: "History" },
  { href: "/settings", label: "Cài đặt", icon: "Settings" },
] as const
