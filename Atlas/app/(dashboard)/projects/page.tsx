import Link from 'next/link';
import { Plus, Edit2, Trash2, Star } from 'lucide-react';
import { getProjectsAdmin, type ProjectStatus } from '../../../lib/api/projects';
import styles from './page.module.css';

interface ProjectsPageProps {
  searchParams: Promise<{ page?: string; status?: string; search?: string }>;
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
      <div className={styles.headerArea}>
        <div>
          <h1 className={styles.pageTitle}>Projects</h1>
          <p className={styles.pageSubtitle}>
            {meta ? `${meta.total} project${meta.total !== 1 ? 's' : ''}` : 'Portfolio project management'}
          </p>
        </div>
        <Link href="/projects/new" className={styles.newBtn} aria-label="Create new project">
          <Plus size={14} aria-hidden="true" />
          New Project
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyText}>No projects found.</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {projects.map((project) => (
            <div key={project.id} className={styles.card}>
              <div className={styles.cardTop}>
                <span className={`${styles.badge} ${STATUS_TONE[project.status] ?? styles.toneNeutral}`}>
                  {project.status}
                </span>
                {project.featured && (
                  <Star size={13} className={styles.featuredStar} aria-label="Featured" />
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

              <div className={styles.cardFooter}>
                <Link
                  href={`/projects/${project.id}/edit`}
                  className={`${styles.iconBtn} ${styles.iconBtnEdit}`}
                  title="Edit project"
                  aria-label={`Edit ${project.title}`}
                >
                  <Edit2 size={14} aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  className={`${styles.iconBtn} ${styles.iconBtnDelete}`}
                  title="Delete project"
                  aria-label={`Delete ${project.title}`}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
