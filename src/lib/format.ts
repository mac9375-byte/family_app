const TZ = "Asia/Seoul";

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("ko-KR", { timeZone: TZ, dateStyle: "medium", timeStyle: "short" });

// YYYY-MM-DD (한국 시간 기준 오늘)
export const todayKST = () => new Date().toLocaleDateString("sv-SE", { timeZone: TZ });
