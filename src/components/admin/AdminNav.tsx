"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "../Icon";

const items = [
  { href: "/admin", label: "ภาพรวม", icon: "dashboard" },
  { href: "/admin/courses", label: "หลักสูตรและบทเรียน", icon: "video_library" },
  { href: "/admin/instructors", label: "ทีมติวเตอร์", icon: "groups" },
  { href: "/admin/members", label: "สมาชิกและอุปกรณ์", icon: "devices" },
  { href: "/admin/messages", label: "ข้อความติดต่อ", icon: "mail" },
  { href: "/admin/settings", label: "ตั้งค่าเว็บไซต์", icon: "settings" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="เมนูผู้ดูแลระบบ" className="flex lg:flex-col gap-gutter-xs overflow-x-auto">
      {items.map((item) => {
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-gutter-sm px-gutter-md py-3 rounded whitespace-nowrap font-label text-label-lg transition-colors duration-state-change ${
              active ? "bg-surface-variant text-primary" : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
            }`}
          >
            <Icon name={item.icon} className="text-title-lg" filled={active} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
