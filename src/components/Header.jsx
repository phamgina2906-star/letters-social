import Avatar from "./Avatar";

function Header({
  totalPosts = 0,
  totalLikes = 0,
  savedCount = 0,
  followingCount = 0,
  unreadNotificationsCount = 0,
  activePage = "feed",
  activeDrawer = null,
  onChangePage,
  onToggleNotifications,
  onToggleSettings,
  myProfile
}) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-top">
          <div className="header-brand">
            <button
              type="button"
              className="brand-home-btn"
              onClick={() => onChangePage?.("feed")}
            >
              <h1>Letters Social Mini</h1>
            </button>
            <p>Bảng tin lớp Ứng dụng Web</p>
          </div>

          <div className="header-controls">
            <nav className="header-nav" aria-label="Điều hướng chính">
              <button
                type="button"
                className={`nav-pill ${activePage === "feed" ? "is-active" : ""}`}
                onClick={() => onChangePage?.("feed")}
              >
                🏠 Bảng tin
              </button>
              <button
                type="button"
                className={`nav-pill nav-profile-pill ${
                  activePage === "profile" ? "is-active" : ""
                }`}
                onClick={() => onChangePage?.("profile")}
              >
                {myProfile && (
                  <Avatar
                    name={myProfile.name}
                    src={myProfile.avatar}
                    size="xs"
                  />
                )}
                <span>{myProfile?.name || "Trang cá nhân"}</span>
              </button>
            </nav>

            <div className="header-utility-group">
              <button
                type="button"
                className={`header-action-pill ${
                  activeDrawer === "notifications" ? "is-active" : ""
                }`}
                onClick={onToggleNotifications}
                aria-label={`Thông báo${
                  unreadNotificationsCount > 0
                    ? ` (${unreadNotificationsCount} chưa đọc)`
                    : ""
                }`}
                aria-expanded={activeDrawer === "notifications"}
              >
                <span className="header-action-icon" aria-hidden="true">
                  🔔
                </span>
                <span className="header-action-label">Thông báo</span>
                {unreadNotificationsCount > 0 && (
                  <span className="notif-count-badge">
                    {unreadNotificationsCount > 9
                      ? "9+"
                      : unreadNotificationsCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                className={`header-action-pill ${
                  activeDrawer === "settings" ? "is-active" : ""
                }`}
                onClick={onToggleSettings}
                aria-label="Mở thanh cài đặt"
                aria-expanded={activeDrawer === "settings"}
              >
                <span className="header-action-icon" aria-hidden="true">
                  ⚙️
                </span>
                <span className="header-action-label">Cài đặt</span>
              </button>
            </div>
          </div>
        </div>

        <div className="header-stats" aria-label="Thống kê nhanh">
          <span className="stat-pill">📝 {totalPosts} bài viết</span>
          <span className="stat-pill">❤️ {totalLikes} lượt thích</span>
          <span className="stat-pill">👥 {followingCount} đang theo dõi</span>
          <span className="stat-pill">🔖 {savedCount} đã lưu</span>
        </div>
      </div>
    </header>
  );
}

export default Header;
