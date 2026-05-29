export const dynamic = "force-dynamic";
import { getAllUsers } from "@/actions/admin.actions";
import { AdminUsersClient } from "@/components/admin/AdminUsersClient";

export default async function AdminUsersPage() {
  const users = await getAllUsers();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F2D5E] dark:text-white">User Management</h1>
        <p className="text-gray-500 text-sm">{users.length} registered users</p>
      </div>
      <AdminUsersClient users={users} />
    </div>
  );
}
