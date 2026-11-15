import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/common/states";
import { NAV_ITEMS } from "@/components/layout/nav-items";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface/60">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-12 md:grid-cols-[1.4fr_1fr_1fr] lg:px-6">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm text-muted-foreground">
            Nền tảng giáo dục an toàn giao thông cho học sinh xã Nhân Hà, tỉnh Ninh Bình — học từ chính những cung đường quen thuộc.
          </p>
        </div>
        <div>
          <p className="label-mono">Khám phá</p>
          <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
            {NAV_ITEMS.slice(1).map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="text-muted-foreground hover:text-primary">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="text-sm">
          <p className="label-mono">Số khẩn cấp</p>
          <ul className="mt-3 space-y-1.5 font-mono text-muted-foreground">
            <li><span className="text-foreground">113</span> · Công an</li>
            <li><span className="text-foreground">114</span> · Cứu hỏa, cứu nạn</li>
            <li><span className="text-foreground">115</span> · Cấp cứu y tế</li>
          </ul>
          <p className="mt-6 text-xs text-muted-foreground">
            Dữ liệu bản đồ © <a className="text-primary" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors.
          </p>
        </div>
      </div>
    </footer>
  );
}
