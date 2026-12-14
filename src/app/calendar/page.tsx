import { requireApproved } from "@/lib/auth";
import { todayKST } from "@/lib/format";
import { createEvent, deleteEvent } from "./actions";

const WEEKDAY = ["일", "월", "화", "수", "목", "금", "토"];

// ponytail: 달력 그리드 대신 다가오는 일정의 월별 목록. 필요해지면 그리드 뷰 추가
export default async function CalendarPage() {
  const { supabase, profile } = await requireApproved();
  const today = todayKST();
  const { data: events, error } = await supabase
    .from("events")
    .select("id, author_id, title, event_date, note")
    .gte("event_date", today)
    .order("event_date");
  if (error) throw new Error(error.message);

  const byMonth = Map.groupBy(events ?? [], (e) => e.event_date.slice(0, 7));

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">가족 일정</h1>
      <form action={createEvent} className="mb-6 grid gap-2 rounded border p-3 sm:grid-cols-[auto_1fr_1fr_auto]">
        <input name="event_date" type="date" required defaultValue={today} className="input" />
        <input name="title" required maxLength={100} placeholder="일정 (예: 할머니 생신)" className="input" />
        <input name="note" maxLength={500} placeholder="메모 (선택)" className="input" />
        <button className="btn">추가</button>
      </form>

      {byMonth.size === 0 && <p className="text-gray-500">다가오는 일정이 없습니다.</p>}
      {[...byMonth].map(([month, list]) => (
        <section key={month} className="mb-6">
          <h2 className="mb-2 font-semibold">{month.replace("-", "년 ")}월</h2>
          <ul className="divide-y rounded border">
            {list.map((e) => {
              const d = new Date(`${e.event_date}T00:00:00`);
              return (
                <li key={e.id} className="flex items-center gap-3 p-3">
                  <span className={`w-16 shrink-0 text-sm ${e.event_date === today ? "font-bold text-orange-600" : "text-gray-600"}`}>
                    {d.getDate()}일 ({WEEKDAY[d.getDay()]})
                  </span>
                  <div className="flex-1">
                    <p>{e.title}</p>
                    {e.note && <p className="text-xs text-gray-500">{e.note}</p>}
                  </div>
                  {(e.author_id === profile.id || profile.role === "admin") && (
                    <form action={deleteEvent.bind(null, e.id)}>
                      <button className="btn-danger">삭제</button>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
