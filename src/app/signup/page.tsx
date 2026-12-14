import Link from "next/link";
import { signup } from "@/app/auth/actions";

export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  const { error } = await searchParams;
  return (
    <div className="mx-auto mt-16 w-full max-w-sm">
      <h1 className="mb-2 text-2xl font-bold">가입 신청</h1>
      <p className="mb-6 text-sm text-gray-500">관리자가 승인하면 이용할 수 있습니다.</p>
      {error && <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <form action={signup} className="flex flex-col gap-3">
        <input name="display_name" required maxLength={30} placeholder="이름 (예: 큰딸 지민)" className="input" />
        <input name="email" type="email" required placeholder="이메일" autoComplete="email" className="input" />
        <input name="password" type="password" required minLength={8} placeholder="비밀번호 (8자 이상)" autoComplete="new-password" className="input" />
        <button className="btn">가입 신청</button>
      </form>
      <p className="mt-4 text-sm">
        이미 계정이 있나요? <Link href="/login" className="underline">로그인</Link>
      </p>
    </div>
  );
}
