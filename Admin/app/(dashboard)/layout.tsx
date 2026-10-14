import { TopNav } from '@/components/top-nav/TopNav';
import { getSessionUser } from '@/lib/auth';

export default async function DashboardGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  return (
    <>
      <TopNav email={user?.email ?? ''} role={user?.role ?? ''} />
      <main>{children}</main>
    </>
  );
}
