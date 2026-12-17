import { useEffect, useState } from "react";
import Avatar from "./Avatar";
import { NOTIFICATION_ICONS } from "../data/notifications";
import { resolveAuthorProfile } from "../data/profiles";

function NotificationsDrawer({
  isOpen,
  notifications,
  myProfile,
  onClose,
  onMarkRead,
  onMarkAllRead,
  onRemoveNotification,
  onClearAll,
  onViewAuthor
}) {
  const [tab, setTab] = useState("all"); // all | unread

  useEffect(() => {
    if (!isOpen) return undefined;
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;
  const visibleList =
    tab === "unread"
      ? notifications.filter((n) => !n.read)
      : notifications;

  function handleItemClick(item) {
    if (!item.read) {
      onMarkRead(item.id);
    }
    if (item.authorId) {
      const profile = resolveAuthorProfile(
        item.authorId,
        item.authorName,
        myProfile,
        item.authorId === "me"
      );
      if (profile) {
        onClose();
        onViewAuthor(profile);
      }
    }
  }

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-drawer-title"
      onClick={onClose}
    >
      <aside
        className="drawer-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <div className="drawer-title-group">
            <h2 id="notifications-drawer-title">🔔 Thông báo</h2>
            {unreadCount > 0 && (
              <span className="drawer-badge">{unreadCount} mới</span>
            )}
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Đóng thanh thông báo"
          >
            ×
          </button>
        </div>

        <div className="drawer-subbar">
          <div className="drawer-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "all"}
              className={`drawer-tab ${tab === "all" ? "is-active" : ""}`}
              onClick={() => setTab("all")}
            >
              Tất cả ({notifications.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "unread"}
              className={`drawer-tab ${tab === "unread" ? "is-active" : ""}`}
              onClick={() => setTab("unread")}
            >
              Chưa đọc ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              className="btn-link"
              onClick={onMarkAllRead}
            >
              ✓ Đọc tất cả
            </button>
          )}
        </div>

        <div className="drawer-body">
          {visibleList.length === 0 ? (
            <div className="drawer-empty">
              <span className="drawer-empty-icon">🔕</span>
              <p className="drawer-empty-title">
                {tab === "unread"
                  ? "Không còn thông báo chưa đọc."
                  : "Chưa có thông báo nào."}
              </p>
              <p className="drawer-empty-desc">
                Các hoạt động như theo dõi, đăng bài, bình luận hoặc cập nhật hồ sơ sẽ xuất hiện tại đây.
              </p>
            </div>
          ) : (
            <ul className="notif-list">
              {visibleList.map((item) => {
                const profile = resolveAuthorProfile(
                  item.authorId,
                  item.authorName,
                  myProfile,
                  item.authorId === "me"
                );
                const icon = NOTIFICATION_ICONS[item.type] || "🔔";
                return (
                  <li
                    key={item.id}
                    className={`notif-item ${item.read ? "" : "is-unread"}`}
                  >
                    <button
                      type="button"
                      className="notif-item-main"
                      onClick={() => handleItemClick(item)}
                    >
                      <div className="notif-avatar-wrap">
                        <Avatar
                          name={profile.name}
                          src={profile.avatar}
                          size="sm"
                        />
                        <span className="notif-type-badge" aria-hidden="true">
                          {icon}
                        </span>
                      </div>

                      <div className="notif-content">
                        <p className="notif-text">
                          <strong>{profile.name}</strong> {item.message}
                        </p>
                        <span className="notif-time">{item.time}</span>
                      </div>

                      {!item.read && (
                        <span className="notif-unread-dot" aria-label="Chưa đọc" />
                      )}
                    </button>

                    <button
                      type="button"
                      className="notif-remove-btn"
                      onClick={() => onRemoveNotification(item.id)}
                      title="Xóa thông báo này"
                      aria-label="Xóa thông báo"
                    >
                      ×
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {notifications.length > 0 && (
          <div className="drawer-footer">
            <button
              type="button"
              className="btn-secondary btn-sm drawer-clear-btn"
              onClick={onClearAll}
            >
              🗑️ Xóa tất cả thông báo
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

export default NotificationsDrawer;
