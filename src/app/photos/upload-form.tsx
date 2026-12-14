"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

// 파일은 브라우저에서 Storage로 직접 올린다(Server Action 본문 크기 제한 회피). 권한은 Storage/테이블 RLS가 검사.
export function UploadForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const file = fd.get("file") as File;
    if (!file?.size) return;
    if (file.size > 10 * 1024 * 1024) return setError("10MB 이하 사진만 올릴 수 있습니다.");

    setBusy(true);
    setError("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${user?.id}/${crypto.randomUUID()}.${ext}`;

    const up = await supabase.storage.from("photos").upload(path, file, { contentType: file.type });
    if (up.error) {
      setBusy(false);
      return setError(up.error.message);
    }
    const ins = await supabase.from("photos").insert({ storage_path: path, caption: String(fd.get("caption") ?? "").trim() || null });
    if (ins.error) {
      await supabase.storage.from("photos").remove([path]);
      setBusy(false);
      return setError(ins.error.message);
    }
    form.reset();
    setBusy(false);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mb-6 flex flex-col gap-2 rounded border p-3 sm:flex-row sm:items-center">
      <input name="file" type="file" accept="image/*" required className="text-sm" />
      <input name="caption" maxLength={200} placeholder="설명 (선택)" className="input" />
      <button disabled={busy} className="btn shrink-0">{busy ? "올리는 중…" : "올리기"}</button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
