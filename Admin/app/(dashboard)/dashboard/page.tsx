import { DashboardGrid } from '../../../components/dashboard-grid/DashboardGrid';
import { getDashboardStats } from '../../../lib/api/stats';

export default async function AdminDashboard() {
  let stats;
  try {
    stats = await getDashboardStats();
  } catch {
    stats = null;
  }

  return (
    <div className="min-h-screen">
      <DashboardGrid stats={stats} />
    </div>
  );
}
