import { useEffect } from "react";
import Avatar from "./Avatar";

function AuthorModal({
  profile,
  isSelf,
  isFollowing,
  posts,
  followedCount,
  onClose,
  onToggleFollow,
  onEditMyProfile,
  onOpenMyProfilePage,
  onFilterByAuthor,
  onOpenLightbox
}) {
  useEffect(() => {
    if (!profile) return undefined;
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [profile, onClose]);

  if (!profile) return null;

  const totalLikesReceived = posts.reduce((sum, post) => sum + (post.likes || 0), 0);
  const followerCount = (profile.baseFollowers || 0) + (!isSelf && isFollowing ? 1 : 0);
  const followingCount = isSelf ? followedCount : profile.baseFollowing || 0;
  const customFields = Array.isArray(profile.customFields) ? profile.customFields : [];
  const skills = Array.isArray(profile.skills) ? profile.skills : [];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="author-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-card profile-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="profile-cover"
          style={{ background: profile.cover }}
        >
          <button
            type="button"
            className="modal-close-floating"
            onClick={onClose}
            aria-label="Đóng hồ sơ"
          >
            ×
          </button>
        </div>

        <div className="profile-modal-body">
          <div className="profile-modal-header">
            <Avatar
              name={profile.name}
              src={profile.avatar}
              size="xl"
              className="profile-avatar-overlap"
            />
            <div className="profile-modal-actions">
              {isSelf ? (
                <>
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    onClick={() => {
                      onClose();
                      onOpenMyProfilePage();
                    }}
                  >
                    👤 Trang cá nhân
                  </button>
                  <button
                    type="button"
                    className="btn-sm"
                    onClick={() => {
                      onClose();
                      onEditMyProfile();
                    }}
                  >
                    ✏️ Chỉnh sửa
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className={`follow-btn ${isFollowing ? "is-following" : ""}`}
                  onClick={() => onToggleFollow(profile.id, profile.name)}
                  aria-pressed={isFollowing}
                >
                  {isFollowing ? "✓ Đang theo dõi" : "+ Theo dõi"}
                </button>
              )}
            </div>
          </div>

          <div className="profile-identity">
            <div className="profile-name-row">
              <h2 id="author-modal-title">{profile.name}</h2>
              {isSelf && <span className="own-badge">Bạn</span>}
            </div>
            <p className="profile-handle">
              @{profile.handle}
              {profile.role ? ` • ${profile.role}` : ""}
            </p>
            {profile.bio && <p className="profile-bio">{profile.bio}</p>}
          </div>

          <div className="profile-stats-grid">
            <div className="profile-stat-box">
              <strong>{posts.length}</strong>
              <span>Bài viết</span>
            </div>
            <div className="profile-stat-box">
              <strong>{followerCount}</strong>
              <span>Người theo dõi</span>
            </div>
            <div className="profile-stat-box">
              <strong>{followingCount}</strong>
              <span>Đang theo dõi</span>
            </div>
            <div className="profile-stat-box">
              <strong>{totalLikesReceived}</strong>
              <span>Lượt thích</span>
            </div>
          </div>

          <div className="profile-info-list">
            {profile.major && (
              <div className="profile-info-item">
                <span className="info-icon">🎓</span>
                <span>
                  <strong>Chuyên ngành:</strong> {profile.major}
                </span>
              </div>
            )}
            {profile.location && (
              <div className="profile-info-item">
                <span className="info-icon">📍</span>
                <span>
                  <strong>Địa điểm:</strong> {profile.location}
                </span>
              </div>
            )}
            {profile.email && (
              <div className="profile-info-item">
                <span className="info-icon">✉️</span>
                <span>
                  <strong>Liên hệ:</strong> {profile.email}
                </span>
              </div>
            )}
            {profile.joinedAt && (
              <div className="profile-info-item">
                <span className="info-icon">📅</span>
                <span>
                  <strong>Tham gia:</strong> {profile.joinedAt}
                </span>
              </div>
            )}
            {customFields.map((field) => (
              <div key={field.id} className="profile-info-item">
                <span className="info-icon">✨</span>
                <span>
                  <strong>{field.label}:</strong> {field.value}
                </span>
              </div>
            ))}
          </div>

          {skills.length > 0 && (
            <div className="profile-skills-section">
              <h3>Kỹ năng & Sở thích</h3>
              <div className="skill-tags">
                {skills.map((skill) => (
                  <span key={skill} className="skill-tag">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="profile-posts-section">
            <div className="section-title-row">
              <h3>Bài viết gần đây ({posts.length})</h3>
              {posts.length > 0 && (
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => {
                    onFilterByAuthor(profile.name);
                    onClose();
                  }}
                >
                  Xem trên bảng tin →
                </button>
              )}
            </div>

            {posts.length === 0 ? (
              <p className="muted-empty">Chưa có bài viết nào được đăng.</p>
            ) : (
              <div className="mini-post-list">
                {posts.slice(0, 4).map((post) => (
                  <div key={post.id} className="mini-post-item">
                    <div className="mini-post-meta">
                      <span className="tag-badge">{post.category}</span>
                      <span className="post-time">{post.time}</span>
                    </div>
                    {post.content && <p className="mini-post-text">{post.content}</p>}
                    {post.images?.length > 0 && (
                      <div className="mini-post-thumbs">
                        {post.images.map((img, idx) => (
                          <button
                            key={`${post.id}-img-${idx}`}
                            type="button"
                            className="mini-thumb-btn"
                            onClick={() =>
                              onOpenLightbox({
                                images: post.images,
                                index: idx,
                                caption: post.content
                              })
                            }
                          >
                            <img src={img} alt={`Ảnh bài viết ${idx + 1}`} />
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="mini-post-stats">
                      <span>❤️ {post.likes}</span>
                      <span>💬 {post.comments?.length || 0}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthorModal;
