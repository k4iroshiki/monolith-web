import { Sidebar } from '@/components/sidebar/Sidebar';
import { MobileNav } from '@/components/mobile-nav/MobileNav';
import { DashboardMotionProvider } from '@/components/motion/DashboardMotionProvider';
import { DrawBorder } from '@/components/motion/DrawBorder';
import { BentoSurface } from '@/components/bento-effect/BentoSurface';
import { getSessionUser } from '@/lib/auth';
import { getSidebarCounts, type SidebarCounts } from '@/lib/api/stats';
import styles from './layout.module.css';

const EMPTY_COUNTS: SidebarCounts = { contactsUnread: null, reportsPending: null };

export default async function DashboardGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  const email = user?.email ?? '';
  const role = user?.role ?? '';

  let counts: SidebarCounts = EMPTY_COUNTS;
  try {
    counts = await getSidebarCounts();
  } catch {
    counts = EMPTY_COUNTS;
  }

  return (
    <DashboardMotionProvider>
      <div className={styles.shell}>
        <a href="#main-content" className={styles.skip}>Skip to content</a>
        <div aria-hidden="true" className={styles.aurora}>
          <span className={styles.auroraA} />
          <span className={styles.auroraB} />
          <span className={styles.auroraC} />
          <span className={styles.auroraD} />
        </div>
        <Sidebar
          email={email}
          role={role}
          contactsUnread={counts.contactsUnread}
          reportsPending={counts.reportsPending}
        />
        <BentoSurface as="div" variant="panel" className={styles.body} clickWave={false} spotlightSize={520}>
          <DrawBorder duration={0.4} delay={0.05} radius={2} />
          <MobileNav
            email={email}
            role={role}
            contactsUnread={counts.contactsUnread}
            reportsPending={counts.reportsPending}
          />
          <main id="main-content" className={styles.main}>
            <div className={styles.mainInner}>{children}</div>
          </main>
        </BentoSurface>
      </div>
    </DashboardMotionProvider>
  );
}
