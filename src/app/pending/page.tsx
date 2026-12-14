import { redirect } from "next/navigation";
import { getMe } from "@/lib/auth";
import { logout } from "@/app/auth/actions";

export default async function PendingPage() {
  const { profile } = await getMe();
  if (!profile) redirect("/login");
  if (profile.status === "approved") redirect("/");
  return (
    <div className="mx-auto mt-16 max-w-sm text-center">
      <h1 className="mb-4 text-2xl font-bold">
        {profile.status === "blocked" ? "이용이 제한된 계정입니다" : "승인 대기 중입니다"}
      </h1>
      <p className="mb-6 text-gray-600">
        {profile.status === "blocked"
          ? "관리자에게 문의해 주세요."
          : `${profile.display_name}님, 관리자가 가입을 승인하면 이용할 수 있습니다.`}
      </p>
      <form action={logout}>
        <button className="btn-outline">로그아웃</button>
      </form>
    </div>
  );
}
