import { Bot, Box, BookOpen, FlaskConical, Home, Info, ListChecks, Map } from "lucide-react";

export const NAV_ITEMS = [
  { to: "/", label: "Trang chủ", icon: Home },
  { to: "/map", label: "Bản đồ", icon: Map },
  { to: "/3d", label: "Không gian 3D", icon: Box },
  { to: "/lab", label: "Phòng thực hành", icon: FlaskConical },
  { to: "/learning", label: "Học tập", icon: BookOpen },
  { to: "/quiz", label: "Kiểm tra", icon: ListChecks },
  { to: "/ai", label: "Trợ lý AI", icon: Bot },
  { to: "/about", label: "Giới thiệu", icon: Info },
] as const;
