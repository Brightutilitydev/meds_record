import { redirect } from "next/navigation";
import { getAuthenticatedHeaderUser, getRoleDashboardPath } from "@/lib/auth";
import LoginPortal from "@/components/LoginPortal";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getAuthenticatedHeaderUser();
  if (user) {
    redirect(getRoleDashboardPath(user.role));
  }

  return <LoginPortal />;
}
