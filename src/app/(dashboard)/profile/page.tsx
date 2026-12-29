export const dynamic = "force-dynamic";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getUserProfile } from "@/actions/profile.actions";
import { ProfileClient } from "@/components/auth/ProfileClient";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const profile = await getUserProfile(session.user.id);
  if (!profile) redirect("/login");

  const { tab } = await searchParams;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F2D5E] dark:text-white">Profile Settings</h1>
        <p className="text-gray-500 text-sm">Manage your account information</p>
      </div>
      <ProfileClient profile={profile} hasPin={!!profile.pin} initialTab={tab === "kyc" ? "kyc" : "info"} />
    </div>
  );
}
