function Header({
  totalPosts = 0,
  totalLikes = 0,
  savedCount = 0,
  theme = "light",
  onToggleTheme
}) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-top">
          <div className="header-brand">
            <h1>Letters Social Mini</h1>
            <p>Bảng tin lớp Ứng dụng Web</p>
          </div>
          {onToggleTheme && (
            <button
              type="button"
              className="theme-toggle"
              onClick={onToggleTheme}
              aria-label={theme === "dark" ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
            >
              {theme === "dark" ? "☀️ Sáng" : "🌙 Tối"}
            </button>
          )}
        </div>

        <div className="header-stats" aria-label="Thống kê nhanh">
          <span className="stat-pill">📝 {totalPosts} bài viết</span>
          <span className="stat-pill">❤️ {totalLikes} lượt thích</span>
          <span className="stat-pill">🔖 {savedCount} đã lưu</span>
        </div>
      </div>
    </header>
  );
}

export default Header;
