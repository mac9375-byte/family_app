import { notFound } from "next/navigation";
import { requireApproved } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { createComment, deleteComment, deletePost } from "../actions";

type Author = { display_name: string } | null;

export default async function PostPage({ params }: PageProps<"/posts/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const { supabase, profile } = await requireApproved();

  const [{ data: post }, { data: comments }] = await Promise.all([
    supabase
      .from("posts")
      .select("id, author_id, title, body, is_notice, created_at, author:profiles(display_name)")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("comments")
      .select("id, author_id, body, created_at, author:profiles(display_name)")
      .eq("post_id", id)
      .order("created_at"),
  ]);
  if (!post) notFound();

  const canDelete = (authorId: string) => authorId === profile.id || profile.role === "admin";
  const name = (a: unknown) => (a as Author)?.display_name;

  return (
    <article>
      <h1 className="text-xl font-bold">
        {post.is_notice && <span className="mr-2 rounded bg-amber-500 px-1.5 py-0.5 text-xs text-white">공지</span>}
        {post.title}
      </h1>
      <div className="mb-4 flex items-center gap-3 text-xs text-gray-500">
        {name(post.author)} · {formatDateTime(post.created_at)}
        {canDelete(post.author_id) && (
          <form action={deletePost.bind(null, post.id)}>
            <button className="btn-danger">삭제</button>
          </form>
        )}
      </div>
      <p className="mb-8 whitespace-pre-wrap">{post.body}</p>

      <section className="border-t pt-4">
        <h2 className="mb-2 font-semibold">댓글 {comments?.length ?? 0}</h2>
        <ul className="mb-4 space-y-2">
          {comments?.map((c) => (
            <li key={c.id} className="rounded bg-gray-50 p-2 text-sm">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <b className="text-gray-700">{name(c.author)}</b> {formatDateTime(c.created_at)}
                {canDelete(c.author_id) && (
                  <form action={deleteComment.bind(null, post.id, c.id)}>
                    <button className="btn-danger text-xs">삭제</button>
                  </form>
                )}
              </div>
              <p className="whitespace-pre-wrap">{c.body}</p>
            </li>
          ))}
        </ul>
        <form action={createComment.bind(null, post.id)} className="flex gap-2">
          <input name="body" required maxLength={2000} placeholder="댓글을 남겨 주세요" className="input" />
          <button className="btn shrink-0">등록</button>
        </form>
      </section>
    </article>
  );
}
