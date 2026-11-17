import { BookOpen, Home, Info, ListChecks, Map } from "lucide-react";

export const NAV_ITEMS = [
  { to: "/", label: "Trang chủ", icon: Home },
  { to: "/map", label: "Bản đồ", icon: Map },
  { to: "/learning", label: "Học tập", icon: BookOpen },
  { to: "/quiz", label: "Kiểm tra", icon: ListChecks },
  { to: "/about", label: "Giới thiệu", icon: Info },
] as const;
