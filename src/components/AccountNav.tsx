"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";

const items = [
  { href: "/account", label: "คอร์สของฉัน", icon: "school" },
  { href: "/account/profile", label: "โปรไฟล์ของฉัน", icon: "person" },
  { href: "/account/orders", label: "ประวัติการชำระเงิน", icon: "receipt_long" },
  { href: "/account/devices", label: "อุปกรณ์ของฉัน", icon: "devices" },
];

export function AccountNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="บัญชีของฉัน" className="flex lg:flex-col gap-gutter-xs overflow-x-auto">
      {items.map((item) => {
        const active = item.href === "/account" ? pathname === "/account" : pathname.startsWith(item.href);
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
