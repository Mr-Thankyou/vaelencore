export const dynamic = "force-dynamic";
import { getAllUsers } from "@/actions/admin.actions";
import { AdminUsersClient } from "@/components/admin/AdminUsersClient";
import { CreateUserDialog } from "@/components/admin/CreateUserDialog";

export default async function AdminUsersPage() {
  const users = await getAllUsers();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2D5E] dark:text-white">User Management</h1>
          <p className="text-gray-500 text-sm">{users.length} registered users</p>
        </div>
        <CreateUserDialog />
      </div>
      <AdminUsersClient users={users} />
    </div>
  );
}
