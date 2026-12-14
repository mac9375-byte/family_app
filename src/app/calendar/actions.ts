"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createEvent(fd: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("events").insert({
    title: String(fd.get("title") ?? "").trim(),
    event_date: String(fd.get("event_date") ?? ""),
    note: String(fd.get("note") ?? "").trim() || null,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/calendar");
}

export async function deleteEvent(id: number) {
  const supabase = await createClient();
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/calendar");
}
