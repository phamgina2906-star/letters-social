import { useState } from "react";
import { POST_CATEGORIES } from "../data/posts";

const AVATAR_COLORS = [
  "#2563eb",
  "#0891b2",
  "#059669",
  "#d97706",
  "#dc2626",
  "#7c3aed",
  "#db2777"
];

function getAvatarInfo(name = "Ẩn danh") {
  const trimmed = name.trim() || "Ẩn danh";
  const parts = trimmed.split(/\s+/);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : trimmed.slice(0, 2).toUpperCase();

  let hash = 0;
  for (let i = 0; i < trimmed.length; i += 1) {
    hash = trimmed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const color = AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
  return { initials, color };
}

const MAX_EDIT_LENGTH = 280;

function PostCard({
  post,
  currentUser,
  onToggleLike,
  onToggleSave,
  onTogglePin,
  onEditPost,
  onDeletePost,
  onAddComment,
  onDeleteComment,
  onCopyPost
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [editCategory, setEditCategory] = useState(post.category || "Chia sẻ");
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [copied, setCopied] = useState(false);

  const { initials, color } = getAvatarInfo(post.author);
  const comments = post.comments || [];
  const canModify = Boolean(post.isOwn);

  function handleStartEdit() {
    if (!canModify) return;
    setEditContent(post.content);
    setEditCategory(post.category || "Chia sẻ");
    setIsEditing(true);
  }

  function handleCancelEdit() {
    setIsEditing(false);
    setEditContent(post.content);
    setEditCategory(post.category || "Chia sẻ");
  }

  function handleSaveEdit(e) {
    e.preventDefault();
    const cleaned = editContent.trim();
    if (!cleaned) return;
    onEditPost(post.id, cleaned, editCategory);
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
    onCopyPost(post);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleCommentSubmit(e) {
    e.preventDefault();
    const cleaned = commentText.trim();
    if (!cleaned) return;
    onAddComment(post.id, {
      author: currentUser?.trim() || "Thành viên lớp",
      text: cleaned
    });
    setCommentText("");
  }

  return (
    <article className={`post-card ${post.pinned ? "is-pinned" : ""}`}>
      <div className="post-meta">
        <div className="post-author-group">
          <div
            className="avatar"
            style={{ backgroundColor: color }}
            aria-hidden="true"
          >
            {initials}
          </div>
          <div>
            <div className="author-line">
              <strong>{post.author}</strong>
              {canModify && <span className="own-badge">Của bạn</span>}
              {post.category && <span className="tag-badge">{post.category}</span>}
              {post.pinned && <span className="pin-badge">📌 Đã ghim</span>}
            </div>
            <span className="post-time">
              {post.time}
              {post.edited ? " • Đã chỉnh sửa" : ""}
            </span>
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
            autoFocus
          />
          <div className="edit-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={handleCancelEdit}
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={!editContent.trim()}
            >
              Lưu thay đổi
            </button>
          </div>
        </form>
      ) : (
        <p className="post-content">{post.content}</p>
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
            <p className="comments-empty">Chưa có bình luận nào. Hãy mở lời trước nhé!</p>
          ) : (
            <ul className="comments-list">
              {comments.map((comment) => (
                <li key={comment.id} className="comment-item">
                  <div className="comment-body">
                    <div className="comment-meta">
                      <strong>{comment.author}</strong>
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
              ))}
            </ul>
          )}

          <form className="comment-form" onSubmit={handleCommentSubmit}>
            <input
              type="text"
              placeholder={`Bình luận với tên "${currentUser?.trim() || "Thành viên lớp"}"...`}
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
