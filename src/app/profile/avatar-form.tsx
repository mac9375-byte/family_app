"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent } from "react";
import { createClient } from "@/lib/supabase/client";

// 파일은 브라우저에서 Storage로 직접 올리고, profiles에는 set_my_avatar RPC로 경로만 저장한다
export function AvatarForm({ userId, currentPath }: { userId: string; currentPath: string | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(file: File | null) {
    setBusy(true);
    setError("");
    const supabase = createClient();
    let path: string | null = null;

    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setBusy(false);
        return setError("2MB 이하 이미지만 올릴 수 있습니다.");
      }
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      path = `${userId}/${crypto.randomUUID()}.${ext}`;
      const up = await supabase.storage.from("avatars").upload(path, file, { contentType: file.type });
      if (up.error) {
        setBusy(false);
        return setError(up.error.message);
      }
    }

    const { error: rpcError } = await supabase.rpc("set_my_avatar", { path });
    if (rpcError) {
      if (path) await supabase.storage.from("avatars").remove([path]);
      setBusy(false);
      return setError(rpcError.message);
    }
    if (currentPath) await supabase.storage.from("avatars").remove([currentPath]);
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="btn-outline w-fit cursor-pointer text-sm">
        {busy ? "저장 중…" : "이미지 변경"}
        <input
          type="file"
          accept="image/*"
          disabled={busy}
          className="hidden"
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            save(e.target.files?.[0] ?? null);
            e.target.value = "";
          }}
        />
      </label>
      {currentPath && (
        <button type="button" disabled={busy} onClick={() => save(null)} className="btn-danger w-fit">
          이미지 삭제
        </button>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
