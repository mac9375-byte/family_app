"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

export async function createPost(fd: FormData) {
  const supabase = await createClient();
  // 공지 권한은 RLS(posts_insert)가 검사한다
  const { data, error } = await supabase
    .from("posts")
    .insert({ title: str(fd, "title"), body: str(fd, "body"), is_notice: fd.get("is_notice") === "on" })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  revalidatePath("/");
  redirect(`/posts/${data.id}`);
}

export async function deletePost(id: number) {
  const supabase = await createClient();
  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  redirect("/");
}

export async function createComment(postId: number, fd: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("comments").insert({ post_id: postId, body: str(fd, "body") });
  if (error) throw new Error(error.message);
  revalidatePath(`/posts/${postId}`);
}

export async function deleteComment(postId: number, id: number) {
  const supabase = await createClient();
  const { error } = await supabase.from("comments").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/posts/${postId}`);
}
