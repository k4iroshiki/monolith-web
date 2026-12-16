import Link from 'next/link';
import { Plus, Edit2, Trash2, Star } from 'lucide-react';
import { getProjectsAdmin, type ProjectStatus } from '../../../lib/api/projects';

interface ProjectsPageProps {
  searchParams: Promise<{ page?: string; status?: string; search?: string }>;
}

const PROJECT_STATUSES: ProjectStatus[] = ['DRAFT', 'PUBLISHED', 'ARCHIVED'];

function toProjectStatus(v?: string): ProjectStatus | undefined {
  return PROJECT_STATUSES.includes(v as ProjectStatus) ? (v as ProjectStatus) : undefined;
}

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
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
        <div>
          <h1 className="font-zzz text-white" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
            Projects Management
          </h1>
          <p className="font-body" style={{ color: 'rgba(228,224,220,0.5)', fontSize: '0.9rem' }}>
            Manage your portfolio projects.
            {meta && <span className="font-mono" style={{ marginLeft: '0.5rem', color: 'rgba(228,224,220,0.3)' }}>({meta.total} total)</span>}
          </p>
        </div>
        <Link
          href="/projects/new"
          style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            background: '#FD8A34', color: '#111216', padding: '0.625rem 1.25rem',
            borderRadius: '8px', fontWeight: 700, fontSize: '0.9rem', textDecoration: 'none',
          }}
          className="font-zzz"
        >
          <Plus size={18} strokeWidth={3} /> New Project
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="font-mono" style={{ padding: '4rem', textAlign: 'center', color: 'rgba(228,224,220,0.3)', fontSize: '0.875rem' }}>
          No projects found.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
          {projects.map((project) => (
            <div
              key={project.id}
              style={{
                background: '#17171B', border: '1px solid rgba(228,224,220,0.06)',
                borderRadius: '12px', padding: '1.25rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <span
                  className="font-mono"
                  style={{
                    fontSize: '0.7rem', padding: '0.2rem 0.5rem', borderRadius: '4px',
                    background: project.status === 'PUBLISHED' ? 'rgba(92,107,192,0.15)' : 'rgba(228,224,220,0.06)',
                    color: project.status === 'PUBLISHED' ? '#5C6BC0' : 'rgba(228,224,220,0.4)',
                  }}
                >
                  {project.status}
                </span>
                {project.featured && (
                  <Star size={14} style={{ color: '#F5B942' }} />
                )}
              </div>
              <h3 className="font-zzz text-white" style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>
                {project.title}
              </h3>
              <p className="font-body" style={{ fontSize: '0.8rem', color: 'rgba(228,224,220,0.5)', marginBottom: '1rem', lineHeight: 1.5 }}>
                {project.description.slice(0, 100)}{project.description.length > 100 ? '…' : ''}
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                {project.techStack.slice(0, 4).map((tech) => (
                  <span key={tech} className="font-mono" style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem', background: 'rgba(228,224,220,0.05)', borderRadius: '3px', color: 'rgba(228,224,220,0.5)' }}>
                    {tech}
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                <Link
                  href={`/projects/${project.id}/edit`}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', background: 'rgba(92,107,192,0.1)', border: '1px solid rgba(92,107,192,0.2)', borderRadius: '6px', color: '#5C6BC0' }}
                >
                  <Edit2 size={14} />
                </Link>
                <button
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: '6px', color: '#ef4444', cursor: 'pointer' }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
