import { getAdminUserDetail } from "@/actions/admin.actions";
import { notFound } from "next/navigation";
import { AdminUserDetailClient } from "@/components/admin/AdminUserDetailClient";
import { ResendInviteButton } from "@/components/admin/ResendInviteButton";

export default async function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getAdminUserDetail(id);
  if (!user) notFound();

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-[#0F2D5E] dark:text-white">{user.name}</h1>
        <p className="text-gray-500 text-sm">{user.email} · Account: {user.accountNumber}</p>
        {user.isInvited && (
          <div className="flex items-center gap-3 mt-3">
            <p className="text-sm text-amber-600">Invited, no password created yet</p>
            <ResendInviteButton userId={user.id} />
          </div>
        )}
      </div>
      <AdminUserDetailClient user={user} />
    </div>
  );
}
