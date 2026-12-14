import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import "./globals.css";
import { getMe } from "@/lib/auth";
import { logout } from "@/app/auth/actions";
import { Avatar } from "@/components/avatar";

export const metadata: Metadata = {
  title: "우리가족",
  description: "가족 커뮤니티",
};

async function Nav() {
  const { profile } = await getMe();
  if (profile?.status !== "approved") return null;
  return (
    <nav className="flex items-center gap-4 text-sm">
      <Link href="/">게시판</Link>
      <Link href="/photos">사진</Link>
      <Link href="/calendar">일정</Link>
      {profile.role === "admin" && <Link href="/admin" className="font-semibold text-orange-600">관리자</Link>}
      <Link href="/profile" className="flex items-center gap-1.5 text-gray-600">
        <Avatar path={profile.avatar_path} name={profile.display_name} size={24} />
        {profile.display_name}
      </Link>
      <form action={logout}>
        <button className="text-gray-500 underline">로그아웃</button>
      </form>
    </nav>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full">
        <header className="border-b">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2 p-4">
            <Link href="/" className="flex items-center gap-1.5 text-lg font-bold">
              {/* Lucide: house */}
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
                <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              </svg>
              우리가족
            </Link>
            <Suspense>
              <Nav />
            </Suspense>
          </div>
        </header>
        <main className="mx-auto max-w-3xl p-4">{children}</main>
      </body>
    </html>
  );
}
