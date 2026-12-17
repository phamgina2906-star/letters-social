import { useEffect } from "react";

const ACCENT_OPTIONS = [
  { id: "blue", label: "Xanh dương", color: "#2563eb" },
  { id: "indigo", label: "Tím chàm", color: "#6366f1" },
  { id: "emerald", label: "Xanh ngọc", color: "#059669" },
  { id: "rose", label: "Hồng đỏ", color: "#e11d48" }
];

const FONT_SIZE_OPTIONS = [
  { id: "sm", label: "Nhỏ" },
  { id: "md", label: "Vừa" },
  { id: "lg", label: "Lớn" }
];

function SettingsDrawer({
  isOpen,
  theme,
  settings,
  onClose,
  onChangeTheme,
  onUpdateSetting,
  onOpenEditProfile,
  onOpenProfilePage,
  onResetData
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-drawer-title"
      onClick={onClose}
    >
      <aside
        className="drawer-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <div className="drawer-title-group">
            <h2 id="settings-drawer-title">⚙️ Cài đặt</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Đóng thanh cài đặt"
          >
            ×
          </button>
        </div>

        <div className="drawer-body settings-body">
          {/* Giao diện: Chế độ sáng / tối */}
          <section className="settings-section">
            <h3 className="settings-section-title">🎨 Giao diện</h3>

            <div className="setting-block">
              <div className="setting-label-row">
                <span className="setting-label">Chế độ hiển thị</span>
                <span className="setting-value-pill">
                  {theme === "dark" ? "🌙 Chế độ tối" : "☀️ Chế độ sáng"}
                </span>
              </div>

              <div className="theme-segmented" role="group" aria-label="Chọn chế độ sáng tối">
                <button
                  type="button"
                  className={`theme-option-btn ${theme === "light" ? "is-active" : ""}`}
                  onClick={() => onChangeTheme("light")}
                  aria-pressed={theme === "light"}
                >
                  <span>☀️</span>
                  <span>Chế độ sáng</span>
                </button>
                <button
                  type="button"
                  className={`theme-option-btn ${theme === "dark" ? "is-active" : ""}`}
                  onClick={() => onChangeTheme("dark")}
                  aria-pressed={theme === "dark"}
                >
                  <span>🌙</span>
                  <span>Chế độ tối</span>
                </button>
              </div>
            </div>

            <div className="setting-block">
              <span className="setting-label">Màu chủ đạo</span>
              <div className="accent-picker-row">
                {ACCENT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`accent-chip ${
                      settings.accent === opt.id ? "is-active" : ""
                    }`}
                    onClick={() => onUpdateSetting("accent", opt.id)}
                  >
                    <span
                      className="accent-dot"
                      style={{ backgroundColor: opt.color }}
                    />
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-block">
              <span className="setting-label">Cỡ chữ nội dung</span>
              <div className="size-segmented" role="group" aria-label="Chọn cỡ chữ">
                {FONT_SIZE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`size-option-btn ${
                      settings.fontSize === opt.id ? "is-active" : ""
                    }`}
                    onClick={() => onUpdateSetting("fontSize", opt.id)}
                    aria-pressed={settings.fontSize === opt.id}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Tùy chọn trải nghiệm */}
          <section className="settings-section">
            <h3 className="settings-section-title">🧩 Hiển thị & Thông báo</h3>

            <label className="setting-toggle-row">
              <div>
                <span className="setting-label">Hiển thị cột thông tin bên trái</span>
                <span className="setting-desc">
                  Hiện thẻ hồ sơ cá nhân và danh sách đang theo dõi cạnh bảng tin
                </span>
              </div>
              <input
                type="checkbox"
                className="toggle-switch"
                checked={settings.showSidebar}
                onChange={(e) => onUpdateSetting("showSidebar", e.target.checked)}
              />
            </label>

            <label className="setting-toggle-row">
              <div>
                <span className="setting-label">Thông báo nhanh ở góc màn hình</span>
                <span className="setting-desc">
                  Hiển thị thông báo phản hồi khi đăng bài, theo dõi hoặc lưu bài
                </span>
              </div>
              <input
                type="checkbox"
                className="toggle-switch"
                checked={settings.enableToasts}
                onChange={(e) => onUpdateSetting("enableToasts", e.target.checked)}
              />
            </label>
          </section>

          {/* Tài khoản */}
          <section className="settings-section">
            <h3 className="settings-section-title">👤 Tài khoản cá nhân</h3>
            <div className="settings-action-list">
              <button
                type="button"
                className="btn-secondary settings-action-btn"
                onClick={() => {
                  onClose();
                  onOpenEditProfile();
                }}
              >
                <span>✏️ Chỉnh sửa thông tin cá nhân</span>
                <span>→</span>
              </button>
              <button
                type="button"
                className="btn-secondary settings-action-btn"
                onClick={() => {
                  onClose();
                  onOpenProfilePage();
                }}
              >
                <span>👤 Đi tới trang cá nhân</span>
                <span>→</span>
              </button>
            </div>
          </section>

          {/* Dữ liệu */}
          <section className="settings-section">
            <h3 className="settings-section-title">💾 Dữ liệu trình duyệt</h3>
            <p className="setting-desc">
              Bài viết, hồ sơ cá nhân và cài đặt của bạn được tự động lưu trên trình duyệt này.
            </p>
            <button
              type="button"
              className="btn-secondary btn-sm settings-reset-btn"
              onClick={() => {
                onResetData();
                onClose();
              }}
            >
              ↺ Khôi phục dữ liệu mẫu ban đầu
            </button>
          </section>
        </div>
      </aside>
    </div>
  );
}

export default SettingsDrawer;
