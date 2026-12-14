"use client";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="rounded bg-red-50 p-4 text-red-700">
      <p className="mb-2">문제가 발생했습니다: {error.message}</p>
      <button onClick={reset} className="underline">다시 시도</button>
    </div>
  );
}
