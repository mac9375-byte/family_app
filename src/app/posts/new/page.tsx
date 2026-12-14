import { requireApproved } from "@/lib/auth";
import { createPost } from "../actions";

export default async function NewPostPage() {
  const { profile } = await requireApproved();
  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">글쓰기</h1>
      <form action={createPost} className="flex flex-col gap-3">
        <input name="title" required maxLength={200} placeholder="제목" className="input" />
        <textarea name="body" required maxLength={10000} rows={10} placeholder="내용" className="input" />
        {profile.role === "admin" && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="is_notice" /> 공지사항으로 등록
          </label>
        )}
        <button className="btn self-end">등록</button>
      </form>
    </div>
  );
}
