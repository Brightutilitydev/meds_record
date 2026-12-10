import { getRoleDashboardPath, requireUser } from "@/lib/auth";
import SettingsForm from "@/components/SettingsForm";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await requireUser();

  return (
    <SettingsForm
      initialName={user.fullName === user.email ? "" : user.fullName}
      initialAvatar={user.profilePic}
      dashboardHref={getRoleDashboardPath(user.role)}
    />
  );
}
