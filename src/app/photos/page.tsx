import { requireApproved } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { deletePhoto } from "./actions";
import { UploadForm } from "./upload-form";

export default async function PhotosPage() {
  const { supabase, profile } = await requireApproved();
  const { data: photos, error } = await supabase
    .from("photos")
    .select("id, uploader_id, storage_path, caption, created_at, uploader:profiles(display_name)")
    .order("created_at", { ascending: false })
    .limit(60); // ponytail: 최근 60장만, 늘어나면 페이지네이션 추가
  if (error) throw new Error(error.message);

  // private 버킷이므로 1시간짜리 signed URL을 한 번에 발급
  const { data: signed } = photos?.length
    ? await supabase.storage.from("photos").createSignedUrls(photos.map((p) => p.storage_path), 3600)
    : { data: [] };
  const urlOf = new Map(signed?.map((s) => [s.path, s.signedUrl ?? undefined]));

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">사진 앨범</h1>
      <UploadForm />
      {!photos?.length && <p className="text-gray-500">아직 사진이 없습니다.</p>}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos?.map((p) => (
          <li key={p.id} className="overflow-hidden rounded border">
            <a href={urlOf.get(p.storage_path)} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element -- signed URL은 만료되므로 이미지 최적화 대상이 아님 */}
              <img src={urlOf.get(p.storage_path)} alt={p.caption ?? ""} className="aspect-square w-full object-cover" />
            </a>
            <div className="p-2 text-xs">
              {p.caption && <p className="mb-1 text-sm">{p.caption}</p>}
              <p className="text-gray-500">
                {(p.uploader as unknown as { display_name: string } | null)?.display_name} · {formatDateTime(p.created_at)}
              </p>
              {(p.uploader_id === profile.id || profile.role === "admin") && (
                <form action={deletePhoto.bind(null, p.id)}>
                  <button className="btn-danger text-xs">삭제</button>
                </form>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
