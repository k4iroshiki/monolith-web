import { Sidebar } from '@/components/sidebar/Sidebar';
import { TopNav } from '@/components/top-nav/TopNav';
import { getSessionUser } from '@/lib/auth';
import styles from './layout.module.css';

export default async function DashboardGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  const email = user?.email ?? '';
  const role = user?.role ?? '';

  return (
    <div className={styles.shell}>
      <Sidebar email={email} role={role} />
      <div className={styles.body}>
        <TopNav />
        <main className={styles.main}>{children}</main>
      </div>
    </div>
  );
}
