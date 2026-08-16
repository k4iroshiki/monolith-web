// app/(dashboard)/layout.tsx
import { TopNav } from '@/components/top-nav/TopNav';

export default function DashboardGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <TopNav />
      <main>{children}</main>
    </>
  );
}