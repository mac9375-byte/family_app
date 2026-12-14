import Link from "next/link";
import { login } from "@/app/auth/actions";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error, message } = await searchParams;
  return (
    <div className="mx-auto mt-16 w-full max-w-sm">
      <h1 className="mb-6 text-2xl font-bold">로그인</h1>
      {message && <p className="mb-4 rounded bg-blue-50 p-3 text-sm text-blue-800">{message}</p>}
      {error && <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <form action={login} className="flex flex-col gap-3">
        <input name="email" type="email" required placeholder="이메일" autoComplete="email" className="input" />
        <input name="password" type="password" required placeholder="비밀번호" autoComplete="current-password" className="input" />
        <button className="btn">로그인</button>
      </form>
      <p className="mt-4 text-sm">
        처음이신가요? <Link href="/signup" className="underline">가입 신청</Link>
      </p>
    </div>
  );
}
