import { DashboardGrid, type ContentItem, type HealthSnapshot } from '../../../components/dashboard-grid/DashboardGrid';
import { getDashboardStats } from '../../../lib/api/stats';
import { getPostsAdmin } from '../../../lib/api/posts';
import { getHealthSnapshot } from '../../../lib/api/health';

export default async function AdminDashboard() {
  // Fetch stats, latest articles, and health in parallel.
  // Tiap fetch independent — kalau satu gagal, yang lain tetap jalan.
  let stats: Awaited<ReturnType<typeof getDashboardStats>> | null = null;
  let content: ContentItem[] | null = null;
  let contentError: string | null = null;
  let health: HealthSnapshot | null = null;
  let healthError: string | null = null;

  try {
    stats = await getDashboardStats();
  } catch {
    stats = null;
  }

  try {
    const postsRes = await getPostsAdmin({ limit: 20 });
    content = postsRes.data.map((p) => ({
      id: p.id,
      kind: 'article' as const,
      title: p.title,
      status: p.status.toLowerCase(),
      category: p.category.toLowerCase(),
      tags: p.tags.map((t) => t.slug),
      views: 0, // views tracking belum ada di Server
      publishedAt: p.publishedAt ?? p.createdAt,
    }));
  } catch (e) {
    content = null;
    contentError = e instanceof Error ? e.message : 'Failed to load articles.';
  }

  try {
    health = await getHealthSnapshot();
  } catch (e) {
    health = null;
    healthError = e instanceof Error ? e.message : 'Failed to load health status.';
  }

  return (
    <div className="min-h-screen">
      <DashboardGrid
        stats={stats}
        content={{ data: content, error: contentError }}
        health={{ data: health, error: healthError }}
      />
    </div>
  );
}
