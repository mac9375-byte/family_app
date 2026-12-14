"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const STATUSES = ["approved", "blocked"] as const;

// 관리자 여부와 '자기 자신 변경 금지'는 RLS(profiles_update_admin)가 검사한다
export async function setStatus(userId: string, status: (typeof STATUSES)[number]) {
  if (!STATUSES.includes(status)) throw new Error("잘못된 상태값");
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").update({ status }).eq("id", userId).select("id");
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error("변경 권한이 없습니다.");
  revalidatePath("/admin");
}
