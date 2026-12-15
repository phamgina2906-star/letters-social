import { useEffect, useMemo, useState } from "react";
import Header from "./components/Header";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { CATEGORIES, POST_CATEGORIES, initialPosts } from "./data/posts";

const STORAGE_KEY = "letters-social-posts-v2";
const THEME_KEY = "letters-social-theme";
const USER_KEY = "letters-social-user";
const MAX_POST_LENGTH = 280;

function formatCurrentTime() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function normalizePost(post) {
  return {
    ...post,
    liked: Boolean(post.liked),
    saved: Boolean(post.saved),
    pinned: Boolean(post.pinned),
    isOwn: Boolean(post.isOwn),
    category: post.category || "Chia sẻ",
    createdAt: post.createdAt || post.id,
    comments: Array.isArray(post.comments)
      ? post.comments.map((c) => ({ ...c, isOwn: Boolean(c.isOwn) }))
      : []
  };
}

function loadStoredPosts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialPosts.map(normalizePost);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return initialPosts.map(normalizePost);

    const normalized = parsed.map(normalizePost);
    const seedById = new Map(initialPosts.map((p) => [p.id, p]));
    const existingIds = new Set(normalized.map((p) => p.id));

    const synced = normalized.map((post) => {
      const seed = seedById.get(post.id);
      if (!seed || post.isOwn) return post;
      return {
        ...post,
        author: seed.author,
        time: seed.time,
        createdAt: seed.createdAt ?? post.createdAt,
        category: seed.category || post.category,
        content: seed.content
      };
    });

    const newSeedPosts = initialPosts
      .filter((seed) => !existingIds.has(seed.id))
      .map(normalizePost);

    return [...newSeedPosts, ...synced];
  } catch {
    return initialPosts.map(normalizePost);
  }
}

function loadStoredTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // Ignore storage errors
  }
  return "light";
}

function loadStoredUser() {
  try {
    return localStorage.getItem(USER_KEY) || "Thành viên lớp";
  } catch {
    return "Thành viên lớp";
  }
}

function App() {
  const [posts, setPosts] = useState(loadStoredPosts);
  const [theme, setTheme] = useState(loadStoredTheme);
  const [currentUser, setCurrentUser] = useState(loadStoredUser);
  const [showFeed, setShowFeed] = useState(true);

  // Composer state
  const [newContent, setNewContent] = useState("");
  const [newCategory, setNewCategory] = useState("Chia sẻ");

  // Search, filter & sort state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");
  const [filterMode, setFilterMode] = useState("all"); // all | saved | liked
  const [sortBy, setSortBy] = useState("newest"); // newest | likes | comments

  // Toast feedback state
  const [toast, setToast] = useState(null);

  function showToast(message, undoPost = null) {
    setToast({ id: Date.now(), message, undoPost });
  }

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    } catch {
      // Ignore storage quota errors
    }
  }, [posts]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(USER_KEY, currentUser);
    } catch {
      // Ignore storage errors
    }
  }, [currentUser]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  function handleToggleTheme() {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }

  function handleCreatePost(e) {
    e.preventDefault();
    const cleanedContent = newContent.trim();
    if (!cleanedContent) return;

    const authorName = currentUser.trim() || "Thành viên lớp";
    const newPost = {
      id: Date.now(),
      author: authorName,
      time: formatCurrentTime(),
      createdAt: Date.now(),
      category: newCategory,
      content: cleanedContent,
      likes: 0,
      liked: false,
      saved: false,
      pinned: false,
      isOwn: true,
      comments: []
    };

    setPosts((prev) => [newPost, ...prev]);
    setNewContent("");
    if (!showFeed) setShowFeed(true);
    showToast("Đã đăng bài viết mới!");
  }

  function handleComposerKeyDown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      handleCreatePost(e);
    }
  }

  function handleToggleLike(id) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== id) return post;
        const nextLiked = !post.liked;
        return {
          ...post,
          liked: nextLiked,
          likes: Math.max(0, post.likes + (nextLiked ? 1 : -1))
        };
      })
    );
  }

  function handleToggleSave(id) {
    let nextSavedState = false;
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== id) return post;
        nextSavedState = !post.saved;
        return { ...post, saved: nextSavedState };
      })
    );
    showToast(nextSavedState ? "Đã lưu bài viết vào mục Đã lưu." : "Đã bỏ lưu bài viết.");
  }

  function handleTogglePin(id) {
    let nextPinnedState = false;
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== id) return post;
        nextPinnedState = !post.pinned;
        return { ...post, pinned: nextPinnedState };
      })
    );
    showToast(nextPinnedState ? "Đã ghim bài viết lên đầu bảng tin." : "Đã bỏ ghim bài viết.");
  }

  function handleEditPost(id, content, category) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id && post.isOwn
          ? { ...post, content, category, edited: true }
          : post
      )
    );
    showToast("Đã cập nhật nội dung bài viết.");
  }

  function handleDeletePost(id) {
    const target = posts.find((post) => post.id === id);
    if (!target || !target.isOwn) return;
    setPosts((prev) => prev.filter((post) => post.id !== id));
    showToast(`Đã xóa bài viết của bạn.`, target);
  }

  function handleUndoDelete() {
    if (!toast?.undoPost) return;
    const restored = toast.undoPost;
    setPosts((prev) => {
      if (prev.some((p) => p.id === restored.id)) return prev;
      return [restored, ...prev];
    });
    setToast(null);
  }

  function handleAddComment(postId, { author, text }) {
    const newComment = {
      id: Date.now(),
      author,
      time: formatCurrentTime(),
      text,
      isOwn: true
    };
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, comments: [...(post.comments || []), newComment] }
          : post
      )
    );
  }

  function handleDeleteComment(postId, commentId) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: (post.comments || []).filter(
                (c) => !(c.id === commentId && c.isOwn)
              )
            }
          : post
      )
    );
  }

  function handleCopyPost(post) {
    const textToCopy = `${post.author} (${post.time}): ${post.content}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(textToCopy).catch(() => {});
    }
    showToast("Đã sao chép nội dung bài viết!");
  }

  function handleResetFilters() {
    setSearchQuery("");
    setSelectedCategory("Tất cả");
    setFilterMode("all");
    setSortBy("newest");
  }

  function handleResetData() {
    setPosts(initialPosts);
    handleResetFilters();
    showToast("Đã khôi phục dữ liệu mẫu ban đầu.");
  }

  const { totalLikes, savedCount, totalComments } = useMemo(() => {
    return posts.reduce(
      (acc, post) => {
        acc.totalLikes += post.likes;
        if (post.saved) acc.savedCount += 1;
        acc.totalComments += (post.comments || []).length;
        return acc;
      },
      { totalLikes: 0, savedCount: 0, totalComments: 0 }
    );
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matched = posts.filter((post) => {
      if (selectedCategory !== "Tất cả" && post.category !== selectedCategory) {
        return false;
      }
      if (filterMode === "saved" && !post.saved) return false;
      if (filterMode === "liked" && !post.liked) return false;

      if (query) {
        const inAuthor = post.author.toLowerCase().includes(query);
        const inContent = post.content.toLowerCase().includes(query);
        const inCategory = (post.category || "").toLowerCase().includes(query);
        const inComments = (post.comments || []).some(
          (c) =>
            c.text.toLowerCase().includes(query) ||
            c.author.toLowerCase().includes(query)
        );
        return inAuthor || inContent || inCategory || inComments;
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (sortBy === "likes") return b.likes - a.likes;
      if (sortBy === "comments") {
        return (b.comments?.length || 0) - (a.comments?.length || 0);
      }
      return (b.createdAt || b.id) - (a.createdAt || a.id);
    });
  }, [posts, searchQuery, selectedCategory, filterMode, sortBy]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== "Tất cả" ||
    filterMode !== "all";

  return (
    <div className="app-shell">
      <Header
        totalPosts={posts.length}
        totalLikes={totalLikes}
        savedCount={savedCount}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="page">
        {/* Khung đăng bài mới */}
        <section className="composer-card" aria-label="Đăng bài viết mới">
          <form onSubmit={handleCreatePost}>
            <div className="composer-top">
              <div className="field-inline">
                <label htmlFor="author-input">Tên của bạn</label>
                <input
                  id="author-input"
                  type="text"
                  value={currentUser}
                  onChange={(e) => setCurrentUser(e.target.value)}
                  placeholder="Nhập tên hiển thị..."
                  maxLength={32}
                />
              </div>

              <div className="field-inline">
                <label htmlFor="category-select">Chủ đề</label>
                <select
                  id="category-select"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                >
                  {POST_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <textarea
              className="composer-textarea"
              rows={3}
              maxLength={MAX_POST_LENGTH}
              placeholder="Bạn đang học gì hay muốn chia sẻ điều gì với lớp hôm nay? (Ctrl + Enter để đăng nhanh)"
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              onKeyDown={handleComposerKeyDown}
            />

            <div className="composer-footer">
              <span
                className={`char-count ${
                  newContent.length > MAX_POST_LENGTH - 30 ? "is-near-limit" : ""
                }`}
              >
                {newContent.length}/{MAX_POST_LENGTH} ký tự
              </span>
              <button type="submit" disabled={!newContent.trim()}>
                ✍️ Đăng bài
              </button>
            </div>
          </form>
        </section>

        {/* Thanh công cụ tìm kiếm, lọc và sắp xếp */}
        <section className="toolbar-card" aria-label="Tìm kiếm và lọc bài viết">
          <div className="toolbar-row">
            <div className="search-box">
              <span className="search-icon" aria-hidden="true">🔍</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo tác giả, nội dung, bình luận..."
                aria-label="Tìm kiếm bài viết"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="clear-search"
                  onClick={() => setSearchQuery("")}
                  aria-label="Xóa từ khóa tìm kiếm"
                >
                  ×
                </button>
              )}
            </div>

            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sắp xếp bài viết"
            >
              <option value="newest">🕒 Mới nhất</option>
              <option value="likes">🔥 Nhiều lượt thích</option>
              <option value="comments">💬 Nhiều bình luận</option>
            </select>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowFeed((prev) => !prev)}
            >
              {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
            </button>
          </div>

          <div className="filter-rows">
            <div className="chip-group" role="group" aria-label="Lọc theo chủ đề">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`chip ${selectedCategory === category ? "is-active" : ""}`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="chip-group" role="group" aria-label="Lọc nhanh">
              <button
                type="button"
                className={`chip ${filterMode === "saved" ? "is-active" : ""}`}
                onClick={() =>
                  setFilterMode((prev) => (prev === "saved" ? "all" : "saved"))
                }
                aria-pressed={filterMode === "saved"}
              >
                🔖 Đã lưu ({savedCount})
              </button>
              <button
                type="button"
                className={`chip ${filterMode === "liked" ? "is-active" : ""}`}
                onClick={() =>
                  setFilterMode((prev) => (prev === "liked" ? "all" : "liked"))
                }
                aria-pressed={filterMode === "liked"}
              >
                ❤️ Đã thích
              </button>
            </div>
          </div>
        </section>

        {showFeed && (
          <NewsFeed
            posts={filteredPosts}
            totalPosts={posts.length}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            currentUser={currentUser}
            onToggleLike={handleToggleLike}
            onToggleSave={handleToggleSave}
            onTogglePin={handleTogglePin}
            onEditPost={handleEditPost}
            onDeletePost={handleDeletePost}
            onAddComment={handleAddComment}
            onDeleteComment={handleDeleteComment}
            onCopyPost={handleCopyPost}
          />
        )}
      </main>

      <Footer totalComments={totalComments} onResetData={handleResetData} />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span>{toast.message}</span>
          {toast.undoPost && (
            <button
              type="button"
              className="toast-undo"
              onClick={handleUndoDelete}
            >
              Hoàn tác
            </button>
          )}
          <button
            type="button"
            className="toast-close"
            onClick={() => setToast(null)}
            aria-label="Đóng thông báo"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
