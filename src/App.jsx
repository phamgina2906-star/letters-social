import { useEffect, useMemo, useRef, useState } from "react";
import Header from "./components/Header";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import Avatar from "./components/Avatar";
import ProfileSidebar from "./components/ProfileSidebar";
import ProfileView from "./components/ProfileView";
import AuthorModal from "./components/AuthorModal";
import EditProfileModal from "./components/EditProfileModal";
import LightboxModal from "./components/LightboxModal";
import NotificationsDrawer from "./components/NotificationsDrawer";
import SettingsDrawer from "./components/SettingsDrawer";
import { CATEGORIES, POST_CATEGORIES, initialPosts } from "./data/posts";
import { INITIAL_NOTIFICATIONS } from "./data/notifications";
import {
  DEFAULT_MY_PROFILE,
  INITIAL_FOLLOWED_IDS,
  SEED_PROFILES,
  resolveAuthorProfile
} from "./data/profiles";
import { compressImageFile } from "./utils/image";

const STORAGE_KEY = "letters-social-posts-v2";
const THEME_KEY = "letters-social-theme";
const USER_KEY = "letters-social-user";
const PROFILE_KEY = "letters-social-profile-v1";
const FOLLOW_KEY = "letters-social-following-v1";
const NOTIFICATIONS_KEY = "letters-social-notifications-v1";
const SETTINGS_KEY = "letters-social-settings-v1";
const MAX_POST_LENGTH = 280;
const MAX_POST_IMAGES = 4;

const DEFAULT_SETTINGS = {
  accent: "blue",
  fontSize: "md",
  showSidebar: true,
  enableToasts: true
};

function formatCurrentTime() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function normalizePost(post) {
  return {
    ...post,
    authorId: post.authorId || (post.isOwn ? "me" : undefined),
    liked: Boolean(post.liked),
    saved: Boolean(post.saved),
    pinned: Boolean(post.pinned),
    isOwn: Boolean(post.isOwn),
    category: post.category || "Chia sẻ",
    content: typeof post.content === "string" ? post.content : "",
    images: Array.isArray(post.images) ? post.images.filter(Boolean) : [],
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
        authorId: seed.authorId,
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

function loadStoredProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        return {
          ...DEFAULT_MY_PROFILE,
          ...parsed,
          id: "me",
          skills: Array.isArray(parsed.skills)
            ? parsed.skills
            : DEFAULT_MY_PROFILE.skills,
          customFields: Array.isArray(parsed.customFields)
            ? parsed.customFields
            : []
        };
      }
    }
    const legacyName = localStorage.getItem(USER_KEY);
    if (legacyName && legacyName.trim()) {
      return {
        ...DEFAULT_MY_PROFILE,
        name: legacyName.trim()
      };
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_MY_PROFILE;
}

function loadStoredFollowing() {
  try {
    const raw = localStorage.getItem(FOLLOW_KEY);
    if (!raw) return INITIAL_FOLLOWED_IDS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((id) => typeof id === "string" && id !== "me");
    }
  } catch {
    // Ignore storage errors
  }
  return INITIAL_FOLLOWED_IDS;
}

function loadStoredNotifications() {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_KEY);
    if (!raw) return INITIAL_NOTIFICATIONS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const seedById = new Map(INITIAL_NOTIFICATIONS.map((n) => [n.id, n]));
      return parsed.map((item) => {
        const seed = seedById.get(item.id);
        if (!seed) return item;
        return {
          ...seed,
          read: Boolean(item.read)
        };
      });
    }
  } catch {
    // Ignore storage errors
  }
  return INITIAL_NOTIFICATIONS;
}

function loadStoredSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_SETTINGS;
}

function App() {
  const [posts, setPosts] = useState(loadStoredPosts);
  const [theme, setTheme] = useState(loadStoredTheme);
  const [myProfile, setMyProfile] = useState(loadStoredProfile);
  const [followedIds, setFollowedIds] = useState(loadStoredFollowing);
  const [notifications, setNotifications] = useState(loadStoredNotifications);
  const [settings, setSettings] = useState(loadStoredSettings);

  // Navigation, Drawers & Modals
  const [activePage, setActivePage] = useState("feed"); // feed | profile
  const [activeDrawer, setActiveDrawer] = useState(null); // null | notifications | settings
  const [showFeed, setShowFeed] = useState(true);
  const [selectedAuthorId, setSelectedAuthorId] = useState(null);
  const [selectedAuthorFallback, setSelectedAuthorFallback] = useState(null);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  // Composer state
  const [newContent, setNewContent] = useState("");
  const [newCategory, setNewCategory] = useState("Chia sẻ");
  const [newImages, setNewImages] = useState([]);
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const imageInputRef = useRef(null);

  // Search, filter & sort state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");
  const [filterMode, setFilterMode] = useState("all"); // all | following | photos | saved | liked
  const [sortBy, setSortBy] = useState("newest"); // newest | likes | comments

  // Toast feedback state
  const [toast, setToast] = useState(null);

  function showToast(message, undoPost = null) {
    if (!settings.enableToasts && !undoPost) return;
    setToast({ id: Date.now(), message, undoPost });
  }

  function pushNotification({ type = "info", authorId = "me", authorName, message }) {
    const entry = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      authorId,
      authorName: authorName || myProfile.name,
      message,
      time: formatCurrentTime(),
      read: false
    };
    setNotifications((prev) => [entry, ...prev].slice(0, 30));
  }

  useEffect(() => {
    document.title =
      activePage === "profile"
        ? `${myProfile.name} - Letters Social`
        : `Letters Social - ${posts.length} bài viết`;
  }, [posts.length, activePage, myProfile.name]);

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
      localStorage.setItem(PROFILE_KEY, JSON.stringify(myProfile));
      localStorage.setItem(USER_KEY, myProfile.name);
    } catch {
      // Ignore storage quota errors
    }
  }, [myProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(FOLLOW_KEY, JSON.stringify(followedIds));
    } catch {
      // Ignore storage errors
    }
  }, [followedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
    } catch {
      // Ignore storage errors
    }
  }, [notifications]);

  useEffect(() => {
    document.documentElement.dataset.accent = settings.accent || "blue";
    document.documentElement.dataset.fontSize = settings.fontSize || "md";
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, [settings]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  function handleChangeTheme(nextTheme) {
    setTheme(nextTheme);
  }

  function handleUpdateSetting(key, value) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  function handleMarkNotificationRead(id) {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  }

  function handleMarkAllNotificationsRead() {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    showToast("Đã đánh dấu tất cả thông báo là đã đọc.");
  }

  function handleRemoveNotification(id) {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }

  function handleClearNotifications() {
    setNotifications([]);
    showToast("Đã xóa tất cả thông báo.");
  }

  async function processComposerFiles(filesList) {
    const files = Array.from(filesList || []).filter((f) =>
      f.type?.startsWith("image/")
    );
    if (!files.length) return;

    const remaining = MAX_POST_IMAGES - newImages.length;
    if (remaining <= 0) {
      showToast(`Bạn chỉ có thể đính kèm tối đa ${MAX_POST_IMAGES} ảnh mỗi bài viết.`);
      return;
    }

    const toProcess = files.slice(0, remaining);
    if (files.length > remaining) {
      showToast(`Chỉ chọn thêm được ${remaining} ảnh (tối đa ${MAX_POST_IMAGES} ảnh/bài).`);
    }

    setIsProcessingImages(true);
    const compressedList = [];
    for (const file of toProcess) {
      try {
        const dataUrl = await compressImageFile(file);
        compressedList.push(dataUrl);
      } catch (err) {
        showToast(err.message || "Không thể xử lý một trong các ảnh đã chọn.");
      }
    }
    setIsProcessingImages(false);

    if (compressedList.length > 0) {
      setNewImages((prev) => [...prev, ...compressedList].slice(0, MAX_POST_IMAGES));
    }
  }

  function handleImageInputChange(e) {
    processComposerFiles(e.target.files);
    e.target.value = "";
  }

  function handleComposerPaste(e) {
    const items = e.clipboardData?.items;
    if (!items) return;
    const pastedFiles = [];
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) pastedFiles.push(file);
      }
    }
    if (pastedFiles.length > 0) {
      e.preventDefault();
      processComposerFiles(pastedFiles);
    }
  }

  function handleComposerDrop(e) {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer?.files?.length) {
      processComposerFiles(e.dataTransfer.files);
    }
  }

  function handleRemoveComposerImage(indexToRemove) {
    setNewImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  }

  function handleCreatePost(e) {
    e.preventDefault();
    const cleanedContent = newContent.trim();
    if (!cleanedContent && newImages.length === 0) return;

    const authorName = myProfile.name.trim() || "Thành viên lớp";
    const newPost = {
      id: Date.now(),
      authorId: "me",
      author: authorName,
      time: formatCurrentTime(),
      createdAt: Date.now(),
      category: newCategory,
      content: cleanedContent,
      images: newImages,
      likes: 0,
      liked: false,
      saved: false,
      pinned: false,
      isOwn: true,
      comments: []
    };

    setPosts((prev) => [newPost, ...prev]);
    setNewContent("");
    setNewImages([]);
    if (!showFeed) setShowFeed(true);
    pushNotification({
      type: "post",
      authorId: "me",
      authorName,
      message:
        newImages.length > 0
          ? `đã đăng bài viết mới kèm ${newImages.length} ảnh trong mục ${newCategory}.`
          : `đã đăng bài viết mới trong mục ${newCategory}.`
    });
    showToast(
      newImages.length > 0
        ? `Đã đăng bài viết kèm ${newImages.length} ảnh!`
        : "Đã đăng bài viết mới!"
    );
  }

  function handleComposerKeyDown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      handleCreatePost(e);
    }
  }

  function handleToggleFollow(authorId, authorName = "thành viên này") {
    if (!authorId || authorId === "me") return;
    const isNowFollowing = !followedIds.includes(authorId);
    setFollowedIds((prev) =>
      isNowFollowing ? [...prev, authorId] : prev.filter((id) => id !== authorId)
    );
    if (isNowFollowing) {
      pushNotification({
        type: "follow",
        authorId,
        authorName,
        message: "đã được thêm vào danh sách Đang theo dõi của bạn."
      });
    }
    showToast(
      isNowFollowing
        ? `Đã theo dõi ${authorName}!`
        : `Đã bỏ theo dõi ${authorName}.`
    );
  }

  function handleViewAuthor(profile) {
    if (!profile) return;
    setSelectedAuthorId(profile.id);
    setSelectedAuthorFallback(profile);
  }

  function handleSaveMyProfile(updatedProfile) {
    setMyProfile(updatedProfile);
    // Sync display name across own posts and own comments
    setPosts((prev) =>
      prev.map((post) => ({
        ...post,
        author:
          post.isOwn || post.authorId === "me"
            ? updatedProfile.name
            : post.author,
        comments: (post.comments || []).map((c) =>
          c.isOwn || c.authorId === "me"
            ? { ...c, author: updatedProfile.name }
            : c
        )
      }))
    );
    pushNotification({
      type: "profile",
      authorId: "me",
      authorName: updatedProfile.name,
      message: "đã cập nhật thông tin hồ sơ cá nhân."
    });
    showToast("Đã cập nhật thông tin cá nhân của bạn!");
  }

  function handleQuickAvatarChange(avatarDataUrl) {
    setMyProfile((prev) => ({ ...prev, avatar: avatarDataUrl }));
    showToast("Đã cập nhật ảnh đại diện mới!");
  }

  function handleFilterByAuthor(authorName) {
    setActivePage("feed");
    setShowFeed(true);
    setSelectedCategory("Tất cả");
    setFilterMode("all");
    setSearchQuery(authorName);
    window.scrollTo({ top: 0, behavior: "smooth" });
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
    showToast(
      nextSavedState
        ? "Đã lưu bài viết vào mục Đã lưu."
        : "Đã bỏ lưu bài viết."
    );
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
    showToast(
      nextPinnedState
        ? "Đã ghim bài viết lên đầu bảng tin."
        : "Đã bỏ ghim bài viết."
    );
  }

  function handleEditPost(id, content, category, images) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id && (post.isOwn || post.authorId === "me")
          ? {
              ...post,
              content,
              category,
              images: Array.isArray(images) ? images : post.images,
              edited: true
            }
          : post
      )
    );
    showToast("Đã cập nhật nội dung bài viết.");
  }

  function handleDeletePost(id) {
    const target = posts.find((post) => post.id === id);
    if (!target || !(target.isOwn || target.authorId === "me")) return;
    setPosts((prev) => prev.filter((post) => post.id !== id));
    showToast("Đã xóa bài viết của bạn.", target);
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

  function handleAddComment(postId, { authorId = "me", author, text }) {
    const targetPost = posts.find((p) => p.id === postId);
    const newComment = {
      id: Date.now(),
      authorId,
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
    if (targetPost) {
      pushNotification({
        type: "comment",
        authorId: targetPost.isOwn ? "me" : targetPost.authorId,
        authorName: targetPost.author,
        message: `— bạn vừa bình luận: "${text.slice(0, 60)}${text.length > 60 ? "..." : ""}"`
      });
    }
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
    const textToCopy = `${post.author} (${post.time}): ${
      post.content || "[Bài viết có hình ảnh]"
    }`;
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
    setPosts(initialPosts.map(normalizePost));
    setFollowedIds(INITIAL_FOLLOWED_IDS);
    handleResetFilters();
    showToast("Đã khôi phục dữ liệu mẫu ban đầu.");
  }

  const { totalLikes, savedCount, totalComments, myPostsCount, photoPostsCount } =
    useMemo(() => {
      return posts.reduce(
        (acc, post) => {
          acc.totalLikes += post.likes;
          if (post.saved) acc.savedCount += 1;
          if (post.isOwn || post.authorId === "me") acc.myPostsCount += 1;
          if (post.images?.length > 0) acc.photoPostsCount += 1;
          acc.totalComments += (post.comments || []).length;
          return acc;
        },
        {
          totalLikes: 0,
          savedCount: 0,
          totalComments: 0,
          myPostsCount: 0,
          photoPostsCount: 0
        }
      );
    }, [posts]);

  const followedProfiles = useMemo(() => {
    const profileMap = new Map(Object.entries(SEED_PROFILES));
    for (const post of posts) {
      const canModify = Boolean(post.isOwn || post.authorId === "me");
      if (canModify) continue;
      const resolved = resolveAuthorProfile(
        post.authorId,
        post.author,
        myProfile,
        false
      );
      if (resolved && !profileMap.has(resolved.id)) {
        profileMap.set(resolved.id, resolved);
      }
    }
    return followedIds.map((id) => profileMap.get(id)).filter(Boolean);
  }, [followedIds, posts, myProfile]);

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matched = posts.filter((post) => {
      const canModify = Boolean(post.isOwn || post.authorId === "me");
      const authorProfile = resolveAuthorProfile(
        post.authorId,
        post.author,
        myProfile,
        canModify
      );

      if (selectedCategory !== "Tất cả" && post.category !== selectedCategory) {
        return false;
      }
      if (filterMode === "saved" && !post.saved) return false;
      if (filterMode === "liked" && !post.liked) return false;
      if (filterMode === "photos" && (!post.images || post.images.length === 0)) {
        return false;
      }
      if (
        filterMode === "following" &&
        !followedIds.includes(authorProfile.id)
      ) {
        return false;
      }

      if (query) {
        const inAuthor = authorProfile.name.toLowerCase().includes(query);
        const inHandle = (authorProfile.handle || "").toLowerCase().includes(query);
        const inContent = (post.content || "").toLowerCase().includes(query);
        const inCategory = (post.category || "").toLowerCase().includes(query);
        const inComments = (post.comments || []).some(
          (c) =>
            c.text.toLowerCase().includes(query) ||
            c.author.toLowerCase().includes(query)
        );
        return inAuthor || inHandle || inContent || inCategory || inComments;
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
  }, [
    posts,
    searchQuery,
    selectedCategory,
    filterMode,
    sortBy,
    followedIds,
    myProfile
  ]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== "Tất cả" ||
    filterMode !== "all";

  // Active AuthorModal profile & posts
  const activeAuthorProfile = useMemo(() => {
    if (!selectedAuthorId) return null;
    if (selectedAuthorId === "me") return myProfile;
    return SEED_PROFILES[selectedAuthorId] || selectedAuthorFallback;
  }, [selectedAuthorId, selectedAuthorFallback, myProfile]);

  const activeAuthorPosts = useMemo(() => {
    if (!activeAuthorProfile) return [];
    return posts.filter((post) => {
      const resolved = resolveAuthorProfile(
        post.authorId,
        post.author,
        myProfile,
        Boolean(post.isOwn || post.authorId === "me")
      );
      return resolved.id === activeAuthorProfile.id;
    });
  }, [activeAuthorProfile, posts, myProfile]);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications]
  );

  const sharedPostActions = {
    onToggleLike: handleToggleLike,
    onToggleSave: handleToggleSave,
    onTogglePin: handleTogglePin,
    onEditPost: handleEditPost,
    onDeletePost: handleDeletePost,
    onAddComment: handleAddComment,
    onDeleteComment: handleDeleteComment,
    onCopyPost: handleCopyPost,
    onNotify: showToast
  };

  return (
    <div className="app-shell">
      <Header
        totalPosts={posts.length}
        totalLikes={totalLikes}
        savedCount={savedCount}
        followingCount={followedIds.length}
        unreadNotificationsCount={unreadNotificationsCount}
        activePage={activePage}
        activeDrawer={activeDrawer}
        onChangePage={setActivePage}
        onToggleNotifications={() =>
          setActiveDrawer((prev) =>
            prev === "notifications" ? null : "notifications"
          )
        }
        onToggleSettings={() =>
          setActiveDrawer((prev) => (prev === "settings" ? null : "settings"))
        }
        myProfile={myProfile}
      />

      <main
        className={`page ${
          activePage === "feed" && settings.showSidebar
            ? "page-feed"
            : "page-profile"
        }`}
      >
        {activePage === "profile" ? (
          <ProfileView
            myProfile={myProfile}
            allPosts={posts}
            followedProfiles={followedProfiles}
            followedIds={followedIds}
            onBackToFeed={() => setActivePage("feed")}
            onEditProfile={() => setIsEditProfileOpen(true)}
            onQuickAvatarChange={handleQuickAvatarChange}
            onViewAuthor={handleViewAuthor}
            onToggleFollow={handleToggleFollow}
            onOpenLightbox={setLightbox}
            onNotify={showToast}
            postActions={sharedPostActions}
          />
        ) : (
          <div
            className={`layout-grid ${
              settings.showSidebar ? "" : "is-single-column"
            }`}
          >
            {settings.showSidebar && (
              <ProfileSidebar
                myProfile={myProfile}
                myPostsCount={myPostsCount}
                followedIds={followedIds}
                followedProfiles={followedProfiles}
                onOpenMyProfile={() => setActivePage("profile")}
                onEditProfile={() => setIsEditProfileOpen(true)}
                onViewAuthor={handleViewAuthor}
                onToggleFollow={handleToggleFollow}
              />
            )}

            <div className="main-column">
              {/* Khung đăng bài mới + đăng ảnh */}
              <section
                className={`composer-card ${isDragOver ? "is-drag-over" : ""}`}
                aria-label="Đăng bài viết mới"
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleComposerDrop}
              >
                <form onSubmit={handleCreatePost}>
                  <div className="composer-header">
                    <div className="composer-user">
                      <Avatar
                        name={myProfile.name}
                        src={myProfile.avatar}
                        size="md"
                        onClick={() => setActivePage("profile")}
                        title="Xem trang cá nhân của bạn"
                      />
                      <div className="composer-user-meta">
                        <div className="composer-user-row">
                          <strong>{myProfile.name}</strong>
                          <button
                            type="button"
                            className="btn-link composer-edit-profile-link"
                            onClick={() => setIsEditProfileOpen(true)}
                          >
                            Chỉnh sửa hồ sơ
                          </button>
                        </div>
                        <span className="composer-user-sub">
                          @{myProfile.handle}
                          {myProfile.role ? ` • ${myProfile.role}` : ""}
                        </span>
                      </div>
                    </div>

                    <div className="composer-category-wrap">
                      <label htmlFor="category-select" className="sr-only">
                        Chủ đề
                      </label>
                      <select
                        id="category-select"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                      >
                        {POST_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            🏷️ {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <textarea
                    className="composer-textarea"
                    rows={3}
                    maxLength={MAX_POST_LENGTH}
                    placeholder="Bạn đang học gì hay muốn chia sẻ hình ảnh gì với lớp hôm nay? (Ctrl + Enter để đăng nhanh, có thể dán hoặc kéo thả ảnh)"
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    onKeyDown={handleComposerKeyDown}
                    onPaste={handleComposerPaste}
                  />

                  {newImages.length > 0 && (
                    <div className="composer-preview-grid">
                      {newImages.map((src, idx) => (
                        <div key={`draft-img-${idx}`} className="preview-thumb">
                          <img src={src} alt={`Ảnh xem trước ${idx + 1}`} />
                          <button
                            type="button"
                            className="preview-remove-btn"
                            onClick={() => handleRemoveComposerImage(idx)}
                            aria-label={`Gỡ ảnh ${idx + 1}`}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="composer-footer">
                    <div className="composer-left-tools">
                      <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="sr-only"
                        onChange={handleImageInputChange}
                      />
                      <button
                        type="button"
                        className="btn-secondary btn-sm photo-upload-btn"
                        onClick={() => imageInputRef.current?.click()}
                        disabled={
                          isProcessingImages ||
                          newImages.length >= MAX_POST_IMAGES
                        }
                      >
                        {isProcessingImages
                          ? "⏳ Đang xử lý ảnh..."
                          : `📷 Thêm ảnh${
                              newImages.length > 0
                                ? ` (${newImages.length}/${MAX_POST_IMAGES})`
                                : ""
                            }`}
                      </button>

                      <span
                        className={`char-count ${
                          newContent.length > MAX_POST_LENGTH - 30
                            ? "is-near-limit"
                            : ""
                        }`}
                      >
                        {newContent.length}/{MAX_POST_LENGTH}
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={
                        isProcessingImages ||
                        (!newContent.trim() && newImages.length === 0)
                      }
                    >
                      ✍️ Đăng bài
                    </button>
                  </div>
                </form>
              </section>

              {/* Thanh công cụ tìm kiếm, lọc và sắp xếp */}
              <section
                className="toolbar-card"
                aria-label="Tìm kiếm và lọc bài viết"
              >
                <div className="toolbar-row">
                  <div className="search-box">
                    <span className="search-icon" aria-hidden="true">
                      🔍
                    </span>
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
                  <div
                    className="chip-group"
                    role="group"
                    aria-label="Lọc theo chủ đề"
                  >
                    {CATEGORIES.map((category) => (
                      <button
                        key={category}
                        type="button"
                        className={`chip ${
                          selectedCategory === category ? "is-active" : ""
                        }`}
                        onClick={() => setSelectedCategory(category)}
                      >
                        {category}
                      </button>
                    ))}
                  </div>

                  <div className="chip-group" role="group" aria-label="Lọc nhanh">
                    <button
                      type="button"
                      className={`chip ${
                        filterMode === "following" ? "is-active" : ""
                      }`}
                      onClick={() =>
                        setFilterMode((prev) =>
                          prev === "following" ? "all" : "following"
                        )
                      }
                      aria-pressed={filterMode === "following"}
                    >
                      👥 Đang theo dõi ({followedIds.length})
                    </button>
                    <button
                      type="button"
                      className={`chip ${
                        filterMode === "photos" ? "is-active" : ""
                      }`}
                      onClick={() =>
                        setFilterMode((prev) =>
                          prev === "photos" ? "all" : "photos"
                        )
                      }
                      aria-pressed={filterMode === "photos"}
                    >
                      🖼️ Có ảnh ({photoPostsCount})
                    </button>
                    <button
                      type="button"
                      className={`chip ${
                        filterMode === "saved" ? "is-active" : ""
                      }`}
                      onClick={() =>
                        setFilterMode((prev) =>
                          prev === "saved" ? "all" : "saved"
                        )
                      }
                      aria-pressed={filterMode === "saved"}
                    >
                      🔖 Đã lưu ({savedCount})
                    </button>
                    <button
                      type="button"
                      className={`chip ${
                        filterMode === "liked" ? "is-active" : ""
                      }`}
                      onClick={() =>
                        setFilterMode((prev) =>
                          prev === "liked" ? "all" : "liked"
                        )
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
                  myProfile={myProfile}
                  followedIds={followedIds}
                  onViewAuthor={handleViewAuthor}
                  onToggleFollow={handleToggleFollow}
                  onOpenLightbox={setLightbox}
                  {...sharedPostActions}
                />
              )}
            </div>
          </div>
        )}
      </main>

      <Footer totalComments={totalComments} onResetData={handleResetData} />

      {/* Thanh thông báo */}
      <NotificationsDrawer
        isOpen={activeDrawer === "notifications"}
        notifications={notifications}
        myProfile={myProfile}
        onClose={() => setActiveDrawer(null)}
        onMarkRead={handleMarkNotificationRead}
        onMarkAllRead={handleMarkAllNotificationsRead}
        onRemoveNotification={handleRemoveNotification}
        onClearAll={handleClearNotifications}
        onViewAuthor={handleViewAuthor}
      />

      {/* Thanh cài đặt (bao gồm chế độ sáng/tối) */}
      <SettingsDrawer
        isOpen={activeDrawer === "settings"}
        theme={theme}
        settings={settings}
        onClose={() => setActiveDrawer(null)}
        onChangeTheme={handleChangeTheme}
        onUpdateSetting={handleUpdateSetting}
        onOpenEditProfile={() => setIsEditProfileOpen(true)}
        onOpenProfilePage={() => setActivePage("profile")}
        onResetData={handleResetData}
      />

      {/* Modal xem thông tin chủ bài đăng */}
      <AuthorModal
        profile={activeAuthorProfile}
        isSelf={activeAuthorProfile?.id === "me"}
        isFollowing={
          activeAuthorProfile
            ? followedIds.includes(activeAuthorProfile.id)
            : false
        }
        posts={activeAuthorPosts}
        followedCount={followedIds.length}
        onClose={() => {
          setSelectedAuthorId(null);
          setSelectedAuthorFallback(null);
        }}
        onToggleFollow={handleToggleFollow}
        onEditMyProfile={() => setIsEditProfileOpen(true)}
        onOpenMyProfilePage={() => setActivePage("profile")}
        onFilterByAuthor={handleFilterByAuthor}
        onOpenLightbox={setLightbox}
      />

      {/* Modal chỉnh sửa & thêm thông tin cá nhân */}
      {isEditProfileOpen && (
        <EditProfileModal
          profile={myProfile}
          onClose={() => setIsEditProfileOpen(false)}
          onSave={handleSaveMyProfile}
          onNotify={showToast}
        />
      )}

      {/* Lightbox xem ảnh phóng to */}
      <LightboxModal
        lightbox={lightbox}
        onClose={() => setLightbox(null)}
        onChangeIndex={(nextIdx) =>
          setLightbox((prev) => (prev ? { ...prev, index: nextIdx } : null))
        }
      />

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
