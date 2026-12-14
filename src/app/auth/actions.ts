"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

export async function login(fd: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: str(fd, "email"),
    password: String(fd.get("password") ?? ""),
  });
  if (error) redirect(`/login?error=${encodeURIComponent("이메일 또는 비밀번호가 올바르지 않습니다.")}`);
  redirect("/");
}

export async function signup(fd: FormData) {
  const supabase = await createClient();
  const origin = (await headers()).get("origin");
  const { data, error } = await supabase.auth.signUp({
    email: str(fd, "email"),
    password: String(fd.get("password") ?? ""),
    options: {
      data: { display_name: str(fd, "display_name") },
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });
  if (error) redirect(`/signup?error=${encodeURIComponent(error.message)}`);
  // 이메일 인증이 켜져 있으면 세션이 없다
  if (!data.session) redirect(`/login?message=${encodeURIComponent("가입 확인 메일을 보냈습니다. 메일의 링크를 누른 뒤 로그인하세요.")}`);
  redirect("/pending");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
