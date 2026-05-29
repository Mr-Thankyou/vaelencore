export const dynamic = "force-dynamic";
import { getAcceptableAccounts, getAcceptableBanksAdmin, getAppSettings } from "@/actions/admin.actions";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export default async function AdminSettingsPage() {
  const [accounts, banks, settings] = await Promise.all([
    getAcceptableAccounts(),
    getAcceptableBanksAdmin(),
    getAppSettings(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F2D5E] dark:text-white">Settings</h1>
        <p className="text-gray-500 text-sm">Manage acceptable accounts, banks, and app settings</p>
      </div>
      <AdminSettingsClient
        accounts={accounts}
        banks={banks}
        settings={settings}
      />
    </div>
  );
}
