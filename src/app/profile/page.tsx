import { Avatar } from "@/components/avatar";
import { requireApproved } from "@/lib/auth";
import { AvatarForm } from "./avatar-form";

export default async function ProfilePage() {
  const { profile } = await requireApproved();
  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">내 프로필</h1>
      <div className="flex items-center gap-6">
        <Avatar path={profile.avatar_path} name={profile.display_name} size={96} />
        <div>
          <p className="mb-3 text-lg font-semibold">{profile.display_name}</p>
          <AvatarForm userId={profile.id} currentPath={profile.avatar_path} />
        </div>
      </div>
    </div>
  );
}
