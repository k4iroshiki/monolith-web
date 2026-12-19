import { Star } from 'lucide-react';
import { PageHeader } from '@/components/page-header/PageHeader';
import { BentoSurface } from '@/components/bento-effect/BentoSurface';
import { getProjectsAdmin, type ProjectStatus } from '@/lib/api/projects';
import styles from './page.module.css';

interface ProjectsPageProps {
  searchParams: Promise<{ page?: string; status?: string }>;
}

const PROJECT_STATUSES: ProjectStatus[] = ['DRAFT', 'PUBLISHED', 'ARCHIVED'];

function toProjectStatus(v?: string): ProjectStatus | undefined {
  return PROJECT_STATUSES.includes(v as ProjectStatus) ? (v as ProjectStatus) : undefined;
}

const STATUS_TONE: Record<ProjectStatus, string> = {
  PUBLISHED: styles.toneGreen,
  DRAFT:     styles.toneAmber,
  ARCHIVED:  styles.toneNeutral,
};

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const params = await searchParams;

  let data;
  try {
    const res = await getProjectsAdmin({
      page: params.page ? Number(params.page) : 1,
      status: toProjectStatus(params.status),
    });
    data = res;
  } catch {
    data = null;
  }

  const projects = data?.data ?? [];
  const meta = data?.meta ?? null;

  return (
    <div className={styles.container}>
      <PageHeader
        title="Projects"
        subtitle={
          meta ? `${meta.total} project${meta.total !== 1 ? 's' : ''}` : 'Portfolio project management'
        }
        breadcrumb={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Projects' }]}
      />

      {projects.length === 0 ? (
        <BentoSurface as="div" variant="card" className={styles.empty}>
          <p className={styles.emptyText}>No projects found.</p>
        </BentoSurface>
      ) : (
        <div className={styles.grid}>
          {projects.map((project) => (
            <BentoSurface key={project.id} as="article" variant="card" spotlightSize={300} className={styles.card}>
              <div className={styles.cardTop}>
                <span className={`${styles.badge} ${STATUS_TONE[project.status] ?? styles.toneNeutral}`}>
                  {project.status}
                </span>
                {project.featured && (
                  <span className={styles.featuredMark} role="img" aria-label="Featured project">
                    <Star size={13} aria-hidden="true" className={styles.featuredStar} />
                  </span>
                )}
              </div>

              <h3 className={styles.cardTitle}>{project.title}</h3>

              <p className={styles.cardDesc}>
                {project.description.slice(0, 100)}{project.description.length > 100 ? '…' : ''}
              </p>

              {project.techStack.length > 0 && (
                <div className={styles.techStack}>
                  {project.techStack.slice(0, 5).map((tech) => (
                    <span key={tech} className={styles.techChip}>{tech}</span>
                  ))}
                </div>
              )}
            </BentoSurface>
          ))}
        </div>
      )}
    </div>
  );
}
