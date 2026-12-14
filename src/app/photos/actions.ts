"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function deletePhoto(id: number) {
  const supabase = await createClient();
  // 행 삭제가 RLS를 통과했을 때만 파일도 지운다
  const { data, error } = await supabase.from("photos").delete().eq("id", id).select("storage_path").maybeSingle();
  if (error) throw new Error(error.message);
  if (data) await supabase.storage.from("photos").remove([data.storage_path]);
  revalidatePath("/photos");
}
