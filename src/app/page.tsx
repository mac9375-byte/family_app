import Link from "next/link";
import { requireApproved } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";

type Row = {
  id: number;
  title: string;
  is_notice: boolean;
  created_at: string;
  author: { display_name: string } | null;
  comments: { count: number }[];
};

export default async function BoardPage() {
  const { supabase } = await requireApproved();
  const { data, error } = await supabase
    .from("posts")
    .select("id, title, is_notice, created_at, author:profiles(display_name), comments(count)")
    .order("is_notice", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100); // ponytail: 최근 100개만, 글이 많아지면 페이지네이션 추가
  if (error) throw new Error(error.message);
  const posts = (data ?? []) as unknown as Row[];

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">게시판</h1>
        <Link href="/posts/new" className="btn">글쓰기</Link>
      </div>
      {posts.length === 0 && <p className="text-gray-500">아직 글이 없습니다. 첫 소식을 남겨 보세요!</p>}
      <ul className="divide-y">
        {posts.map((p) => (
          <li key={p.id} className={p.is_notice ? "bg-amber-50" : ""}>
            <Link href={`/posts/${p.id}`} className="block px-2 py-3 hover:bg-gray-50">
              <div className="font-medium">
                {p.is_notice && <span className="mr-2 rounded bg-amber-500 px-1.5 py-0.5 text-xs text-white">공지</span>}
                {p.title}
                {p.comments[0]?.count > 0 && <span className="ml-1 text-sm text-blue-600">[{p.comments[0].count}]</span>}
              </div>
              <div className="text-xs text-gray-500">
                {p.author?.display_name} · {formatDateTime(p.created_at)}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
