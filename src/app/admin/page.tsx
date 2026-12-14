import { requireAdmin, type Profile } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { setStatus } from "./actions";

const LABEL: Record<Profile["status"], string> = { pending: "승인 대기", approved: "회원", blocked: "차단됨" };

export default async function AdminPage() {
  const { supabase, profile: me } = await requireAdmin();
  const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  const users = (data ?? []) as Profile[];

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">회원 관리</h1>
      {(["pending", "approved", "blocked"] as const).map((status) => {
        const list = users.filter((u) => u.status === status);
        return (
          <section key={status} className="mb-6">
            <h2 className="mb-2 font-semibold">{LABEL[status]} ({list.length})</h2>
            {list.length === 0 ? (
              <p className="text-sm text-gray-400">없음</p>
            ) : (
              <ul className="divide-y rounded border">
                {list.map((u) => (
                  <li key={u.id} className="flex items-center gap-3 p-3">
                    <div className="flex-1">
                      <p>
                        {u.display_name}
                        {u.role === "admin" && <span className="ml-2 text-xs text-orange-600">관리자</span>}
                      </p>
                      <p className="text-xs text-gray-500">가입 {formatDateTime(u.created_at)}</p>
                    </div>
                    {u.id !== me.id && (
                      <div className="flex gap-2">
                        {status !== "approved" && (
                          <form action={setStatus.bind(null, u.id, "approved")}>
                            <button className="btn text-sm">{status === "blocked" ? "차단 해제" : "승인"}</button>
                          </form>
                        )}
                        {status !== "blocked" && (
                          <form action={setStatus.bind(null, u.id, "blocked")}>
                            <button className="btn-outline text-sm text-red-600">{status === "pending" ? "거절" : "차단"}</button>
                          </form>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
