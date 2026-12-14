import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Profile = {
  id: string;
  display_name: string;
  role: "member" | "admin";
  status: "pending" | "approved" | "blocked";
  avatar_path: string | null;
  created_at: string;
};

export async function getMe() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, profile: null };
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  return { supabase, profile: data as Profile | null };
}

// 화면용 가드. 실제 데이터 접근 차단은 RLS가 한다.
export async function requireApproved() {
  const { supabase, profile } = await getMe();
  if (!profile) redirect("/login");
  if (profile.status !== "approved") redirect("/pending");
  return { supabase, profile };
}

export async function requireAdmin() {
  const me = await requireApproved();
  if (me.profile.role !== "admin") redirect("/");
  return me;
}
