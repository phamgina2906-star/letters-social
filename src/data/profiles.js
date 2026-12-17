export const COVER_GRADIENTS = [
  {
    id: "ocean",
    label: "Đại dương",
    value: "linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)"
  },
  {
    id: "indigo",
    label: "Chạng vạng",
    value: "linear-gradient(135deg, #4f46e5 0%, #9333ea 100%)"
  },
  {
    id: "emerald",
    label: "Lục bảo",
    value: "linear-gradient(135deg, #059669 0%, #14b8a6 100%)"
  },
  {
    id: "sunset",
    label: "Hoàng hôn",
    value: "linear-gradient(135deg, #f97316 0%, #ec4899 100%)"
  },
  {
    id: "rose",
    label: "Hoa hồng",
    value: "linear-gradient(135deg, #e11d48 0%, #f43f5e 100%)"
  },
  {
    id: "slate",
    label: "Tối giản",
    value: "linear-gradient(135deg, #334155 0%, #0f172a 100%)"
  }
];

export const CUSTOM_FIELD_PRESETS = [
  { label: "GitHub", placeholder: "github.com/username" },
  { label: "Ngày sinh", placeholder: "VD: 15/08/2004" },
  { label: "CLB / Đội nhóm", placeholder: "VD: CLB Lập trình Web" },
  { label: "Mục tiêu", placeholder: "VD: Làm chủ React & TypeScript" },
  { label: "Sở thích", placeholder: "VD: Chụp ảnh, đọc sách, cà phê" },
  { label: "Website", placeholder: "https://..." }
];

export const DEFAULT_MY_PROFILE = {
  id: "me",
  name: "Thành viên lớp",
  handle: "thanhvienlop",
  role: "Sinh viên • Lớp Ứng dụng Web",
  bio: "Đang học React và cùng mọi người xây dựng Letters Social Mini.",
  avatar: "",
  cover: COVER_GRADIENTS[0].value,
  location: "Việt Nam",
  major: "Công nghệ Thông tin",
  email: "",
  joinedAt: "Tháng 9, 2025",
  skills: ["React", "HTML/CSS", "JavaScript"],
  customFields: [],
  baseFollowers: 12
};

export const SEED_PROFILES = {
  "vy-cutee": {
    id: "vy-cutee",
    name: "Vy cutee",
    handle: "vy.cutee",
    role: "Sinh viên CNTT • Team Frontend",
    bio: "Yêu thích thiết kế giao diện gọn gàng, học React mỗi ngày và sưu tầm tip CSS hay ho ✨",
    avatar: "",
    cover: COVER_GRADIENTS[3].value,
    location: "TP. Hồ Chí Minh",
    major: "Kỹ thuật Phần mềm",
    email: "vy.cutee@webclass.edu.vn",
    joinedAt: "Tháng 9, 2025",
    skills: ["React", "CSS", "UI/UX", "Figma"],
    customFields: [
      { id: "cf-vy-1", label: "Sở thích", value: "Thiết kế UI, trà sữa ít đường" },
      { id: "cf-vy-2", label: "CLB", value: "CLB Thiết kế & Web" }
    ],
    baseFollowers: 48,
    baseFollowing: 21
  },
  "linh-bong-den": {
    id: "linh-bong-den",
    name: "Linh bóng đèn",
    handle: "linh.lightbulb",
    role: "Thành viên lớp Ứng dụng Web",
    bio: "Thích khám phá công cụ build siêu nhanh như Vite và chia sẻ ghi chú học tập cho cả lớp 💡",
    avatar: "",
    cover: COVER_GRADIENTS[2].value,
    location: "Hà Nội",
    major: "Khoa học Máy tính",
    email: "linh.dev@webclass.edu.vn",
    joinedAt: "Tháng 9, 2025",
    skills: ["Vite", "JavaScript", "Git", "Node.js"],
    customFields: [
      { id: "cf-linh-1", label: "Mục tiêu", value: "Hoàn thành đồ án web fullstack" }
    ],
    baseFollowers: 35,
    baseFollowing: 18
  },
  "gina-pham": {
    id: "gina-pham",
    name: "Gina Pham",
    handle: "ginapham",
    role: "Trợ giảng nhóm Frontend",
    bio: "Đam mê component-driven UI, clean code và hỗ trợ mọi người gỡ bug React Hooks 🚀",
    avatar: "",
    cover: COVER_GRADIENTS[1].value,
    location: "Đà Nẵng",
    major: "Hệ thống Thông tin",
    email: "gina.pham@webclass.edu.vn",
    joinedAt: "Tháng 8, 2025",
    skills: ["React", "TypeScript", "Clean Code", "Architecture"],
    customFields: [
      { id: "cf-gina-1", label: "GitHub", value: "github.com/ginapham-dev" },
      { id: "cf-gina-2", label: "Sở thích", value: "Đọc sách kỹ thuật, chạy bộ" }
    ],
    baseFollowers: 82,
    baseFollowing: 34
  },
  "dai-bang-sa-mac": {
    id: "dai-bang-sa-mac",
    name: "Đại bàng sa mạc",
    handle: "desert.eagle",
    role: "Chuyên gia đặt câu hỏi khó",
    bio: "Luôn tò mò cách mọi thứ hoạt động dưới tầng sâu: State, Storage, Performance và Backend.",
    avatar: "",
    cover: COVER_GRADIENTS[5].value,
    location: "Cần Thơ",
    major: "An toàn Thông tin",
    email: "eagle@webclass.edu.vn",
    joinedAt: "Tháng 9, 2025",
    skills: ["State Management", "LocalStorage", "Linux", "Security"],
    customFields: [
      { id: "cf-db-1", label: "Châm ngôn", value: "Hiểu bản chất trước khi dùng thư viện" }
    ],
    baseFollowers: 61,
    baseFollowing: 15
  },
  "huy-dep-trai": {
    id: "huy-dep-trai",
    name: "Huy đẹp trai",
    handle: "huy.webdev",
    role: "Lớp trưởng • Lớp Ứng dụng Web",
    bio: "Kết nối anh em trong lớp, tổ chức mini hackathon và cùng nhau build sản phẩm chất lượng!",
    avatar: "",
    cover: COVER_GRADIENTS[0].value,
    location: "TP. Hồ Chí Minh",
    major: "Kỹ thuật Phần mềm",
    email: "huy.class@webclass.edu.vn",
    joinedAt: "Tháng 8, 2025",
    skills: ["React", "Product", "Teamwork", "JavaScript"],
    customFields: [
      { id: "cf-huy-1", label: "Vai trò", value: "Nhóm trưởng dự án Letters Social" }
    ],
    baseFollowers: 74,
    baseFollowing: 40
  },
  "nhu-zui-ze": {
    id: "nhu-zui-ze",
    name: "Như zui zẻ",
    handle: "nhu.zuize",
    role: "Thành viên lớp Ứng dụng Web",
    bio: "Sáng code Python, tối code React, lúc nào cũng tràn đầy năng lượng tích cực 🌈",
    avatar: "",
    cover: COVER_GRADIENTS[4].value,
    location: "Huế",
    major: "Khoa học Dữ liệu",
    email: "nhu.data@webclass.edu.vn",
    joinedAt: "Tháng 10, 2025",
    skills: ["Python", "React", "Data Viz", "SQL"],
    customFields: [
      { id: "cf-nhu-1", label: "Sở thích", value: "Nhiếp ảnh, âm nhạc acoustic" }
    ],
    baseFollowers: 53,
    baseFollowing: 29
  }
};

export const INITIAL_FOLLOWED_IDS = [];

export function findProfileByAuthorName(name, myProfile) {
  const cleaned = String(name || "").trim().toLowerCase();
  if (!cleaned) return null;
  if (myProfile && myProfile.name.trim().toLowerCase() === cleaned) {
    return myProfile;
  }
  return (
    Object.values(SEED_PROFILES).find(
      (profile) => profile.name.trim().toLowerCase() === cleaned
    ) || null
  );
}

export function resolveAuthorProfile(authorId, authorName, myProfile, isOwn = false) {
  if (isOwn || authorId === "me") {
    return myProfile;
  }
  if (authorId && SEED_PROFILES[authorId]) {
    return SEED_PROFILES[authorId];
  }
  const matched = findProfileByAuthorName(authorName, myProfile);
  if (matched) return matched;

  const fallbackName = String(authorName || "Thành viên").trim() || "Thành viên";
  const slug = fallbackName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "") || "member";

  return {
    id: authorId || `guest-${slug}`,
    name: fallbackName,
    handle: slug,
    role: "Thành viên lớp Ứng dụng Web",
    bio: "Thành viên tích cực của cộng đồng Letters Social Mini.",
    avatar: "",
    cover: COVER_GRADIENTS[0].value,
    location: "Lớp Ứng dụng Web",
    major: "Công nghệ Thông tin",
    email: "",
    joinedAt: "Tháng 9, 2025",
    skills: ["Web Dev"],
    customFields: [],
    baseFollowers: 10,
    baseFollowing: 8
  };
}
