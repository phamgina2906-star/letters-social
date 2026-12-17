export const INITIAL_NOTIFICATIONS = [
  {
    id: "notif-1",
    type: "post",
    authorId: "vy-cutee",
    authorName: "Vy cutee",
    message: "vừa đăng bài viết mới trong chủ đề React.",
    time: "08:30",
    read: false
  },
  {
    id: "notif-2",
    type: "comment",
    authorId: "gina-pham",
    authorName: "Gina Pham",
    message: "đã bình luận trong bài viết của Đại bàng sa mạc.",
    time: "11:35",
    read: false
  },
  {
    id: "notif-3",
    type: "post",
    authorId: "huy-dep-trai",
    authorName: "Huy đẹp trai",
    message: "vừa đăng bài viết mới trong chủ đề Chia sẻ.",
    time: "13:45",
    read: true
  }
];

export const NOTIFICATION_ICONS = {
  like: "❤️",
  comment: "💬",
  follow: "👥",
  post: "📝",
  profile: "✨",
  save: "🔖",
  pin: "📌",
  info: "🔔"
};
