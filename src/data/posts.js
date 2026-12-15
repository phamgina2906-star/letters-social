export const CATEGORIES = ["Tất cả", "Học tập", "React", "Chia sẻ", "Hỏi đáp"];

export const POST_CATEGORIES = CATEGORIES.filter((cat) => cat !== "Tất cả");

export const initialPosts = [
  {
    id: 1,
    author: "Vy cutee",
    time: "08:30",
    createdAt: 1700000100000,
    category: "React",
    content: "Hôm nay bắt đầu học React! Cảm giác tách giao diện thành từng component rất gọn gàng.",
    likes: 4,
    liked: false,
    saved: false,
    pinned: false,
    isOwn: false,
    comments: [
      {
        id: 101,
        author: "Huy đẹp trai",
        time: "08:42",
        text: "Cố lên nha, học tới Hooks còn thú vị nữa!",
        isOwn: false
      }
    ]
  },
  {
    id: 2,
    author: "Linh bóng đèn",
    time: "09:15",
    createdAt: 1700000200000,
    category: "Học tập",
    content: "Mình vừa tạo Component đầu tiên và chạy thử trên Vite, tốc độ reload nhanh thật sự.",
    likes: 7,
    liked: false,
    saved: false,
    pinned: false,
    isOwn: false,
    comments: []
  },
  {
    id: 3,
    author: "Gina Pham",
    time: "10:00",
    createdAt: 1700000300000,
    category: "React",
    content: "Props giúp tái sử dụng giao diện rất hiệu quả, đặc biệt khi hiển thị danh sách bài viết.",
    likes: 2,
    liked: false,
    saved: false,
    pinned: false,
    isOwn: false,
    comments: []
  },
  {
    id: 4,
    author: "Đại bàng sa mạc",
    time: "11:20",
    createdAt: 1700000400000,
    category: "Hỏi đáp",
    content: "State thay đổi, giao diện cập nhật. Mọi người thường dùng localStorage kết hợp useEffect như thế nào để lưu dữ liệu?",
    likes: 9,
    liked: false,
    saved: true,
    pinned: true,
    isOwn: false,
    comments: [
      {
        id: 102,
        author: "Gina Pham",
        time: "11:35",
        text: "Mình đọc từ localStorage ở initial state của useState rồi đồng bộ lại trong useEffect đó!",
        isOwn: false
      }
    ]
  },
  {
    id: 5,
    author: "Huy đẹp trai",
    time: "13:45",
    createdAt: 1700000500000,
    category: "Chia sẻ",
    content: "Cùng xây dựng Letters Social Mini thật nhiều tiện ích hay ho cho lớp Ứng dụng Web nào!",
    likes: 3,
    liked: false,
    saved: false,
    pinned: false,
    isOwn: false,
    comments: []
  },
  {
    id: 6,
    author: "Như zui zẻ",
    time: "21:08",
    createdAt: 1700000600000,
    category: "Chia sẻ",
    content: "Học Python vui quá đi!",
    likes: 8,
    liked: false,
    saved: false,
    pinned: false,
    isOwn: false,
    comments: []
  }
];
