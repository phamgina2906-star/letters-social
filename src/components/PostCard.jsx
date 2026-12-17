import { useRef, useState } from "react";
import { POST_CATEGORIES } from "../data/posts";
import { resolveAuthorProfile } from "../data/profiles";
import { compressImageFile } from "../utils/image";
import Avatar from "./Avatar";

const MAX_EDIT_LENGTH = 280;
const MAX_POST_IMAGES = 4;

function PostCard({
  post,
  myProfile,
  followedIds = [],
  onViewAuthor,
  onToggleFollow,
  onOpenLightbox,
  onToggleLike,
  onToggleSave,
  onTogglePin,
  onEditPost,
  onDeletePost,
  onAddComment,
  onDeleteComment,
  onCopyPost,
  onNotify
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [editCategory, setEditCategory] = useState(post.category || "Chia sẻ");
  const [editImages, setEditImages] = useState(post.images || []);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [copied, setCopied] = useState(false);
  const editImageInputRef = useRef(null);

  const canModify = Boolean(post.isOwn || post.authorId === "me");
  const authorProfile = resolveAuthorProfile(
    post.authorId,
    post.author,
    myProfile,
    canModify
  );
  const isFollowing = !canModify && followedIds.includes(authorProfile.id);
  const comments = post.comments || [];
  const images = Array.isArray(post.images) ? post.images : [];

  function handleStartEdit() {
    if (!canModify) return;
    setEditContent(post.content || "");
    setEditCategory(post.category || "Chia sẻ");
    setEditImages(Array.isArray(post.images) ? [...post.images] : []);
    setIsEditing(true);
  }

  function handleCancelEdit() {
    setIsEditing(false);
    setEditContent(post.content || "");
    setEditCategory(post.category || "Chia sẻ");
    setEditImages(Array.isArray(post.images) ? [...post.images] : []);
  }

  async function handleEditAddImages(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;

    const remaining = MAX_POST_IMAGES - editImages.length;
    if (remaining <= 0) {
      onNotify?.(`Mỗi bài viết chỉ đính kèm tối đa ${MAX_POST_IMAGES} ảnh.`);
      return;
    }

    const selected = files.slice(0, remaining);
    const nextImages = [];
    for (const file of selected) {
      try {
        const compressed = await compressImageFile(file);
        nextImages.push(compressed);
      } catch (err) {
        onNotify?.(err.message || "Không thể xử lý hình ảnh.");
      }
    }
    if (nextImages.length > 0) {
      setEditImages((prev) => [...prev, ...nextImages]);
    }
  }

  function handleRemoveEditImage(idxToRemove) {
    setEditImages((prev) => prev.filter((_, idx) => idx !== idxToRemove));
  }

  function handleSaveEdit(e) {
    e.preventDefault();
    const cleaned = editContent.trim();
    if (!cleaned && editImages.length === 0) return;
    onEditPost(post.id, cleaned, editCategory, editImages);
    setIsEditing(false);
  }

  function handleEditKeyDown(e) {
    if (e.key === "Escape") {
      handleCancelEdit();
    } else if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      handleSaveEdit(e);
    }
  }

  function handleCopy() {
    onCopyPost({ ...post, author: authorProfile.name });
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleCommentSubmit(e) {
    e.preventDefault();
    const cleaned = commentText.trim();
    if (!cleaned) return;
    onAddComment(post.id, {
      authorId: "me",
      author: myProfile?.name?.trim() || "Thành viên lớp",
      text: cleaned
    });
    setCommentText("");
  }

  return (
    <article className={`post-card ${post.pinned ? "is-pinned" : ""}`}>
      <div className="post-meta">
        <div className="post-author-group">
          <Avatar
            name={authorProfile.name}
            src={authorProfile.avatar}
            size="md"
            onClick={() => onViewAuthor?.(authorProfile)}
            title={`Xem thông tin của ${authorProfile.name}`}
          />
          <div className="author-info-block">
            <div className="author-line">
              <button
                type="button"
                className="author-name-btn"
                onClick={() => onViewAuthor?.(authorProfile)}
                title={`Xem thông tin của ${authorProfile.name}`}
              >
                {authorProfile.name}
              </button>

              {canModify ? (
                <span className="own-badge">Của bạn</span>
              ) : (
                <button
                  type="button"
                  className={`follow-btn follow-btn-xs ${
                    isFollowing ? "is-following" : ""
                  }`}
                  onClick={() =>
                    onToggleFollow?.(authorProfile.id, authorProfile.name)
                  }
                  aria-pressed={isFollowing}
                >
                  {isFollowing ? "✓ Đang theo dõi" : "+ Theo dõi"}
                </button>
              )}

              {post.category && <span className="tag-badge">{post.category}</span>}
              {post.pinned && <span className="pin-badge">📌 Đã ghim</span>}
            </div>
            <div className="post-submeta">
              <span className="post-handle">@{authorProfile.handle}</span>
              <span>•</span>
              <span className="post-time">
                {post.time}
                {post.edited ? " • Đã chỉnh sửa" : ""}
              </span>
            </div>
          </div>
        </div>

        <div className="post-tools">
          <button
            type="button"
            className={`icon-btn ${post.pinned ? "is-active" : ""}`}
            onClick={() => onTogglePin(post.id)}
            title={post.pinned ? "Bỏ ghim bài viết" : "Ghim lên đầu bảng tin"}
            aria-label={post.pinned ? "Bỏ ghim bài viết" : "Ghim bài viết"}
          >
            📌
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={handleCopy}
            title="Sao chép nội dung"
            aria-label="Sao chép nội dung"
          >
            {copied ? "✓" : "📋"}
          </button>
          {canModify && (
            <>
              <button
                type="button"
                className="icon-btn"
                onClick={isEditing ? handleCancelEdit : handleStartEdit}
                title="Chỉnh sửa bài viết của bạn"
                aria-label="Chỉnh sửa bài viết"
              >
                ✏️
              </button>
              <button
                type="button"
                className="icon-btn danger"
                onClick={() => onDeletePost(post.id)}
                title="Xóa bài viết của bạn"
                aria-label="Xóa bài viết"
              >
                🗑️
              </button>
            </>
          )}
        </div>
      </div>

      {isEditing ? (
        <form className="edit-form" onSubmit={handleSaveEdit}>
          <div className="edit-row">
            <label className="sr-only" htmlFor={`edit-cat-${post.id}`}>
              Chủ đề
            </label>
            <select
              id={`edit-cat-${post.id}`}
              value={editCategory}
              onChange={(e) => setEditCategory(e.target.value)}
            >
              {POST_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <span className="char-count">
              {editContent.length}/{MAX_EDIT_LENGTH}
            </span>
          </div>

          <textarea
            rows={3}
            maxLength={MAX_EDIT_LENGTH}
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            onKeyDown={handleEditKeyDown}
            placeholder="Nhập nội dung bài viết..."
            autoFocus
          />

          {editImages.length > 0 && (
            <div className="composer-preview-grid edit-preview-grid">
              {editImages.map((src, idx) => (
                <div key={`edit-img-${idx}`} className="preview-thumb">
                  <img src={src} alt={`Ảnh đính kèm ${idx + 1}`} />
                  <button
                    type="button"
                    className="preview-remove-btn"
                    onClick={() => handleRemoveEditImage(idx)}
                    aria-label="Gỡ ảnh"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="edit-actions">
            <input
              ref={editImageInputRef}
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={handleEditAddImages}
            />
            <button
              type="button"
              className="btn-secondary btn-sm edit-add-img-btn"
              onClick={() => editImageInputRef.current?.click()}
              disabled={editImages.length >= MAX_POST_IMAGES}
            >
              📷 Thêm ảnh ({editImages.length}/{MAX_POST_IMAGES})
            </button>

            <div className="edit-submit-group">
              <button
                type="button"
                className="btn-secondary"
                onClick={handleCancelEdit}
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={!editContent.trim() && editImages.length === 0}
              >
                Lưu thay đổi
              </button>
            </div>
          </div>
        </form>
      ) : (
        <>
          {post.content && <p className="post-content">{post.content}</p>}

          {images.length > 0 && (
            <div
              className={`post-gallery gallery-count-${Math.min(
                images.length,
                4
              )}`}
            >
              {images.map((src, idx) => (
                <button
                  key={`${post.id}-photo-${idx}`}
                  type="button"
                  className="post-gallery-item"
                  onClick={() =>
                    onOpenLightbox?.({
                      images,
                      index: idx,
                      caption: post.content
                        ? `${authorProfile.name}: ${post.content}`
                        : `Ảnh của ${authorProfile.name}`
                    })
                  }
                  aria-label={`Phóng to ảnh ${idx + 1}`}
                >
                  <img
                    src={src}
                    alt={
                      post.content
                        ? `${post.content.slice(0, 60)} (${idx + 1})`
                        : `Hình ảnh ${idx + 1}`
                    }
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}
        </>
      )}

      <div className="post-actions">
        <div className="action-group">
          <button
            type="button"
            className={`action-btn ${post.liked ? "is-liked" : ""}`}
            onClick={() => onToggleLike(post.id)}
            aria-pressed={post.liked}
          >
            <span>{post.liked ? "❤️" : "🤍"}</span>
            <span>{post.likes} Thích</span>
          </button>

          <button
            type="button"
            className={`action-btn ${showComments ? "is-active" : ""}`}
            onClick={() => setShowComments((prev) => !prev)}
            aria-expanded={showComments}
          >
            <span>💬</span>
            <span>{comments.length} Bình luận</span>
          </button>
        </div>

        <button
          type="button"
          className={`action-btn ${post.saved ? "is-saved" : ""}`}
          onClick={() => onToggleSave(post.id)}
          aria-pressed={post.saved}
        >
          <span>{post.saved ? "🔖" : "📑"}</span>
          <span>{post.saved ? "Đã lưu" : "Lưu"}</span>
        </button>
      </div>

      {showComments && (
        <div className="comments-box">
          {comments.length === 0 ? (
            <p className="comments-empty">
              Chưa có bình luận nào. Hãy mở lời trước nhé!
            </p>
          ) : (
            <ul className="comments-list">
              {comments.map((comment) => {
                const commentProfile = resolveAuthorProfile(
                  comment.authorId,
                  comment.author,
                  myProfile,
                  comment.isOwn
                );
                return (
                  <li key={comment.id} className="comment-item">
                    <Avatar
                      name={commentProfile.name}
                      src={commentProfile.avatar}
                      size="xs"
                      onClick={() => onViewAuthor?.(commentProfile)}
                    />
                    <div className="comment-body">
                      <div className="comment-meta">
                        <button
                          type="button"
                          className="author-name-btn comment-author-btn"
                          onClick={() => onViewAuthor?.(commentProfile)}
                        >
                          {commentProfile.name}
                        </button>
                        <span>{comment.time}</span>
                      </div>
                      <p>{comment.text}</p>
                    </div>
                    {comment.isOwn && (
                      <button
                        type="button"
                        className="comment-delete"
                        onClick={() => onDeleteComment(post.id, comment.id)}
                        title="Xóa bình luận của bạn"
                        aria-label="Xóa bình luận"
                      >
                        ×
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <form className="comment-form" onSubmit={handleCommentSubmit}>
            <input
              type="text"
              placeholder={`Bình luận với tên "${
                myProfile?.name?.trim() || "Thành viên lớp"
              }"...`}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              maxLength={200}
            />
            <button type="submit" disabled={!commentText.trim()}>
              Gửi
            </button>
          </form>
        </div>
      )}
    </article>
  );
}

export default PostCard;
