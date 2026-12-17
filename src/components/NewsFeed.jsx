import { useEffect } from "react";
import PostCard from "./PostCard";

function NewsFeed({
  posts,
  totalPosts,
  hasActiveFilters,
  onResetFilters,
  myProfile,
  followedIds,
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
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  const countLabel =
    hasActiveFilters && typeof totalPosts === "number"
      ? `${posts.length} / ${totalPosts} bài viết`
      : `${posts.length} bài viết`;

  return (
    <section className="feed" aria-label="Danh sách bài viết">
      <div className="feed-header">
        <h2>Bảng tin ({countLabel})</h2>
        {hasActiveFilters && (
          <button
            type="button"
            className="btn-link"
            onClick={onResetFilters}
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      {posts.length === 0 ? (
        <div className="empty-state">
          <p className="empty-title">
            {hasActiveFilters
              ? "Không tìm thấy bài viết phù hợp."
              : "Chưa có bài viết nào trên bảng tin."}
          </p>
          <p className="empty-desc">
            {hasActiveFilters
              ? "Thử đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc để xem toàn bộ bài viết."
              : "Hãy là người đầu tiên chia sẻ điều gì đó thú vị ở khung đăng bài phía trên!"}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              className="btn-secondary"
              onClick={onResetFilters}
            >
              Xem tất cả bài viết
            </button>
          )}
        </div>
      ) : (
        posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            myProfile={myProfile}
            followedIds={followedIds}
            onViewAuthor={onViewAuthor}
            onToggleFollow={onToggleFollow}
            onOpenLightbox={onOpenLightbox}
            onToggleLike={onToggleLike}
            onToggleSave={onToggleSave}
            onTogglePin={onTogglePin}
            onEditPost={onEditPost}
            onDeletePost={onDeletePost}
            onAddComment={onAddComment}
            onDeleteComment={onDeleteComment}
            onCopyPost={onCopyPost}
            onNotify={onNotify}
          />
        ))
      )}
    </section>
  );
}

export default NewsFeed;
