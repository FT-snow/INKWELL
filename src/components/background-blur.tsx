"use client";

import { usePathname } from "next/navigation";

export function BackgroundBlur() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[1]"
      style={{ backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" }}
    />
  );
}
