import Avatar from "./Avatar";

function ProfileSidebar({
  myProfile,
  myPostsCount,
  followedIds,
  followedProfiles,
  onOpenMyProfile,
  onEditProfile,
  onViewAuthor,
  onToggleFollow
}) {
  const skills = Array.isArray(myProfile.skills) ? myProfile.skills : [];
  const customFields = Array.isArray(myProfile.customFields)
    ? myProfile.customFields
    : [];

  return (
    <aside className="sidebar" aria-label="Thông tin cá nhân và danh sách đang theo dõi">
      {/* Thẻ thông tin cá nhân của bản thân */}
      <section className="sidebar-card my-profile-card">
        <div
          className="sidebar-cover"
          style={{ background: myProfile.cover }}
        />
        <div className="sidebar-profile-body">
          <Avatar
            name={myProfile.name}
            src={myProfile.avatar}
            size="lg"
            className="sidebar-avatar-overlap"
            onClick={onOpenMyProfile}
            title="Mở trang cá nhân của bạn"
          />

          <div className="sidebar-identity">
            <button
              type="button"
              className="author-name-btn sidebar-name-btn"
              onClick={onOpenMyProfile}
            >
              {myProfile.name}
            </button>
            <span className="sidebar-handle">@{myProfile.handle}</span>
            {myProfile.role && <p className="sidebar-role">{myProfile.role}</p>}
          </div>

          {myProfile.bio && <p className="sidebar-bio">{myProfile.bio}</p>}

          <div className="sidebar-stats">
            <button
              type="button"
              className="sidebar-stat-item"
              onClick={onOpenMyProfile}
            >
              <strong>{myPostsCount}</strong>
              <span>Bài viết</span>
            </button>
            <button
              type="button"
              className="sidebar-stat-item"
              onClick={onOpenMyProfile}
            >
              <strong>{followedIds.length}</strong>
              <span>Đang theo dõi</span>
            </button>
            <button
              type="button"
              className="sidebar-stat-item"
              onClick={onOpenMyProfile}
            >
              <strong>{myProfile.baseFollowers || 12}</strong>
              <span>Theo dõi</span>
            </button>
          </div>

          {(myProfile.major || myProfile.location || customFields.length > 0) && (
            <div className="sidebar-details">
              {myProfile.major && (
                <div className="sidebar-detail-row">
                  <span>🎓</span>
                  <span>{myProfile.major}</span>
                </div>
              )}
              {myProfile.location && (
                <div className="sidebar-detail-row">
                  <span>📍</span>
                  <span>{myProfile.location}</span>
                </div>
              )}
              {customFields.slice(0, 2).map((item) => (
                <div key={item.id} className="sidebar-detail-row">
                  <span>✨</span>
                  <span>
                    <strong>{item.label}:</strong> {item.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {skills.length > 0 && (
            <div className="skill-tags sidebar-skills">
              {skills.slice(0, 5).map((skill) => (
                <span key={skill} className="skill-tag skill-tag-sm">
                  {skill}
                </span>
              ))}
              {skills.length > 5 && (
                <span className="skill-tag skill-tag-sm">+{skills.length - 5}</span>
              )}
            </div>
          )}

          <div className="sidebar-profile-actions">
            <button
              type="button"
              className="btn-sm"
              onClick={onEditProfile}
            >
              ✏️ Chỉnh sửa hồ sơ
            </button>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={onOpenMyProfile}
            >
              Trang cá nhân
            </button>
          </div>
        </div>
      </section>

      {/* Thẻ danh sách tài khoản đang theo dõi */}
      <section className="sidebar-card suggestions-card">
        <div className="sidebar-section-header">
          <h3>👥 Đang theo dõi</h3>
          <span className="sidebar-count">{followedProfiles.length}</span>
        </div>

        {followedProfiles.length === 0 ? (
          <p className="sidebar-empty-note">
            Bạn chưa theo dõi tài khoản nào. Nhấn <strong>+ Theo dõi</strong> trên bài viết để thêm vào danh sách này.
          </p>
        ) : (
          <ul className="suggestions-list">
            {followedProfiles.map((member) => (
              <li key={member.id} className="suggestion-item">
                <div className="suggestion-user">
                  <Avatar
                    name={member.name}
                    src={member.avatar}
                    size="sm"
                    onClick={() => onViewAuthor(member)}
                  />
                  <div className="suggestion-info">
                    <button
                      type="button"
                      className="author-name-btn suggestion-name"
                      onClick={() => onViewAuthor(member)}
                    >
                      {member.name}
                    </button>
                    <span className="suggestion-sub">@{member.handle}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="follow-btn follow-btn-xs is-following"
                  onClick={() => onToggleFollow(member.id, member.name)}
                  aria-pressed={true}
                  title="Nhấn để bỏ theo dõi"
                >
                  Đang theo dõi
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
}

export default ProfileSidebar;
