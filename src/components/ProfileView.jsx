import { useRef, useState } from "react";
import Avatar from "./Avatar";
import PostCard from "./PostCard";
import { compressImageFile } from "../utils/image";

function ProfileView({
  myProfile,
  allPosts,
  followedProfiles,
  followedIds,
  onBackToFeed,
  onEditProfile,
  onQuickAvatarChange,
  onViewAuthor,
  onToggleFollow,
  onOpenLightbox,
  onNotify,
  postActions
}) {
  const [activeTab, setActiveTab] = useState("posts"); // posts | photos | following | saved
  const [isUpdatingAvatar, setIsUpdatingAvatar] = useState(false);
  const avatarInputRef = useRef(null);

  const myPosts = allPosts.filter((p) => p.isOwn || p.authorId === "me");
  const savedPosts = allPosts.filter((p) => p.saved);
  const myPhotos = myPosts.flatMap((post) =>
    (post.images || []).map((src, idx) => ({
      id: `${post.id}-${idx}`,
      src,
      post,
      index: idx
    }))
  );
  const totalLikesReceived = myPosts.reduce((sum, p) => sum + (p.likes || 0), 0);
  const skills = Array.isArray(myProfile.skills) ? myProfile.skills : [];
  const customFields = Array.isArray(myProfile.customFields)
    ? myProfile.customFields
    : [];

  async function handleAvatarPick(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setIsUpdatingAvatar(true);
    try {
      const compressed = await compressImageFile(file, {
        maxWidth: 360,
        maxHeight: 360,
        quality: 0.85
      });
      onQuickAvatarChange(compressed);
    } catch (err) {
      onNotify?.(err.message || "Không thể cập nhật ảnh đại diện.");
    } finally {
      setIsUpdatingAvatar(false);
    }
  }

  return (
    <section className="profile-page" aria-label="Trang cá nhân của bạn">
      <div className="profile-hero-card">
        <div
          className="profile-hero-cover"
          style={{ background: myProfile.cover }}
        >
          <button
            type="button"
            className="btn-back-floating"
            onClick={onBackToFeed}
          >
            ← Quay lại bảng tin
          </button>
        </div>

        <div className="profile-hero-body">
          <div className="profile-hero-top">
            <div className="profile-avatar-editable">
              <Avatar
                name={myProfile.name}
                src={myProfile.avatar}
                size="xl"
                className="profile-avatar-overlap"
              />
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handleAvatarPick}
              />
              <button
                type="button"
                className="avatar-camera-btn"
                onClick={() => avatarInputRef.current?.click()}
                disabled={isUpdatingAvatar}
                title="Đổi ảnh đại diện nhanh"
                aria-label="Đổi ảnh đại diện"
              >
                📷
              </button>
            </div>

            <div className="profile-hero-actions">
              <button type="button" onClick={onEditProfile}>
                ✏️ Chỉnh sửa & thêm thông tin
              </button>
            </div>
          </div>

          <div className="profile-identity">
            <div className="profile-name-row">
              <h2>{myProfile.name}</h2>
              <span className="own-badge">Trang cá nhân</span>
            </div>
            <p className="profile-handle">
              @{myProfile.handle}
              {myProfile.role ? ` • ${myProfile.role}` : ""}
            </p>
            {myProfile.bio ? (
              <p className="profile-bio">{myProfile.bio}</p>
            ) : (
              <p className="profile-bio is-placeholder">
                Bạn chưa viết giới thiệu. Nhấn "Chỉnh sửa & thêm thông tin" để bổ sung nhé!
              </p>
            )}
          </div>

          <div className="profile-stats-grid">
            <div className="profile-stat-box">
              <strong>{myPosts.length}</strong>
              <span>Bài viết</span>
            </div>
            <div className="profile-stat-box">
              <strong>{myProfile.baseFollowers || 12}</strong>
              <span>Người theo dõi</span>
            </div>
            <div className="profile-stat-box">
              <strong>{followedIds.length}</strong>
              <span>Đang theo dõi</span>
            </div>
            <div className="profile-stat-box">
              <strong>{totalLikesReceived}</strong>
              <span>Lượt thích nhận được</span>
            </div>
          </div>

          <div className="profile-info-card-grid">
            <div className="profile-info-block">
              <div className="section-title-row">
                <h3>ℹ️ Thông tin cá nhân</h3>
                <button
                  type="button"
                  className="btn-link"
                  onClick={onEditProfile}
                >
                  + Thêm / sửa
                </button>
              </div>
              <div className="profile-info-list">
                {myProfile.major && (
                  <div className="profile-info-item">
                    <span className="info-icon">🎓</span>
                    <span>
                      <strong>Chuyên ngành:</strong> {myProfile.major}
                    </span>
                  </div>
                )}
                {myProfile.location && (
                  <div className="profile-info-item">
                    <span className="info-icon">📍</span>
                    <span>
                      <strong>Địa điểm:</strong> {myProfile.location}
                    </span>
                  </div>
                )}
                {myProfile.email && (
                  <div className="profile-info-item">
                    <span className="info-icon">✉️</span>
                    <span>
                      <strong>Liên hệ:</strong> {myProfile.email}
                    </span>
                  </div>
                )}
                {myProfile.joinedAt && (
                  <div className="profile-info-item">
                    <span className="info-icon">📅</span>
                    <span>
                      <strong>Tham gia:</strong> {myProfile.joinedAt}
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
            </div>

            <div className="profile-info-block">
              <div className="section-title-row">
                <h3>🏷️ Kỹ năng & Sở thích</h3>
                <button
                  type="button"
                  className="btn-link"
                  onClick={onEditProfile}
                >
                  Chỉnh sửa
                </button>
              </div>
              {skills.length === 0 ? (
                <p className="muted-empty">Chưa thêm kỹ năng hoặc sở thích nào.</p>
              ) : (
                <div className="skill-tags">
                  {skills.map((skill) => (
                    <span key={skill} className="skill-tag">
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sub-navigation tabs */}
      <div className="profile-tabs" role="tablist" aria-label="Mục trang cá nhân">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "posts"}
          className={`profile-tab ${activeTab === "posts" ? "is-active" : ""}`}
          onClick={() => setActiveTab("posts")}
        >
          📝 Bài viết của tôi ({myPosts.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "photos"}
          className={`profile-tab ${activeTab === "photos" ? "is-active" : ""}`}
          onClick={() => setActiveTab("photos")}
        >
          🖼️ Ảnh đã đăng ({myPhotos.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "following"}
          className={`profile-tab ${activeTab === "following" ? "is-active" : ""}`}
          onClick={() => setActiveTab("following")}
        >
          👥 Đang theo dõi ({followedProfiles.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "saved"}
          className={`profile-tab ${activeTab === "saved" ? "is-active" : ""}`}
          onClick={() => setActiveTab("saved")}
        >
          🔖 Đã lưu ({savedPosts.length})
        </button>
      </div>

      {/* Tab panels */}
      <div className="profile-tab-panel">
        {activeTab === "posts" && (
          myPosts.length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">Bạn chưa đăng bài viết nào.</p>
              <p className="empty-desc">
                Quay lại bảng tin để chia sẻ bài viết hoặc đăng ảnh đầu tiên của bạn nhé!
              </p>
              <button type="button" onClick={onBackToFeed}>
                ✍️ Đăng bài ngay
              </button>
            </div>
          ) : (
            myPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                myProfile={myProfile}
                followedIds={followedIds}
                onViewAuthor={onViewAuthor}
                onToggleFollow={onToggleFollow}
                onOpenLightbox={onOpenLightbox}
                {...postActions}
              />
            ))
          )
        )}

        {activeTab === "photos" && (
          myPhotos.length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">Chưa có hình ảnh nào được đăng.</p>
              <p className="empty-desc">
                Hãy đăng bài viết kèm hình ảnh trên bảng tin để lưu giữ khoảnh khắc tại đây.
              </p>
              <button type="button" onClick={onBackToFeed}>
                📷 Đăng ảnh ngay
              </button>
            </div>
          ) : (
            <div className="photo-album-grid">
              {myPhotos.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="photo-album-tile"
                  onClick={() =>
                    onOpenLightbox({
                      images: item.post.images,
                      index: item.index,
                      caption: item.post.content
                    })
                  }
                >
                  <img src={item.src} alt={item.post.content || "Ảnh đã đăng"} />
                  <span className="photo-album-time">{item.post.time}</span>
                </button>
              ))}
            </div>
          )
        )}

        {activeTab === "following" && (
          followedProfiles.length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">Bạn chưa theo dõi thành viên nào.</p>
              <p className="empty-desc">
                Nhấn nút "+ Theo dõi" trên bài viết hoặc hồ sơ bạn cùng lớp để cập nhật nhanh bài đăng của họ.
              </p>
              <button type="button" onClick={onBackToFeed}>
                Khám phá bảng tin
              </button>
            </div>
          ) : (
            <div className="following-grid">
              {followedProfiles.map((member) => (
                <div key={member.id} className="following-card">
                  <div
                    className="following-card-cover"
                    style={{ background: member.cover }}
                  />
                  <div className="following-card-body">
                    <Avatar
                      name={member.name}
                      src={member.avatar}
                      size="md"
                      className="following-avatar-overlap"
                      onClick={() => onViewAuthor(member)}
                    />
                    <button
                      type="button"
                      className="author-name-btn following-name"
                      onClick={() => onViewAuthor(member)}
                    >
                      {member.name}
                    </button>
                    <span className="suggestion-sub">@{member.handle}</span>
                    {member.bio && <p className="following-bio">{member.bio}</p>}
                    <div className="following-card-actions">
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        onClick={() => onViewAuthor(member)}
                      >
                        Xem hồ sơ
                      </button>
                      <button
                        type="button"
                        className="follow-btn follow-btn-xs is-following"
                        onClick={() => onToggleFollow(member.id, member.name)}
                      >
                        ✓ Đang theo dõi
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {activeTab === "saved" && (
          savedPosts.length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">Chưa có bài viết đã lưu.</p>
              <p className="empty-desc">
                Nhấn nút "Lưu" ở bài viết bất kỳ để xem lại nhanh trong mục này.
              </p>
            </div>
          ) : (
            savedPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                myProfile={myProfile}
                followedIds={followedIds}
                onViewAuthor={onViewAuthor}
                onToggleFollow={onToggleFollow}
                onOpenLightbox={onOpenLightbox}
                {...postActions}
              />
            ))
          )
        )}
      </div>
    </section>
  );
}

export default ProfileView;
