// public 버킷(avatars)의 이미지를 표시하고, 없으면 이름 첫 글자를 보여준다
export function avatarUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${path}`;
}

export function Avatar({ path, name, size = 32 }: { path: string | null; name: string; size?: number }) {
  const style = { width: size, height: size };
  if (!path) {
    return (
      <span style={style} className="inline-flex shrink-0 items-center justify-center rounded-full bg-gray-200 text-xs font-semibold text-gray-600">
        {name.slice(0, 1)}
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element -- 작은 아바타라 이미지 최적화 설정(remotePatterns) 생략
  return <img src={avatarUrl(path)} alt={`${name} 프로필`} style={style} className="shrink-0 rounded-full object-cover" />;
}
