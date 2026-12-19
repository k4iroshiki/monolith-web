import { Bug, FileText, AlertTriangle, HelpCircle, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '@/components/page-header/PageHeader';
import { BentoSurface } from '@/components/bento-effect/BentoSurface';
import { getReports, resolveReport, type ReportStatus, type ReportType } from '@/lib/api/reports';
import styles from './page.module.css';

interface ReportsPageProps {
  searchParams: Promise<{ page?: string; status?: string; type?: string }>;
}

const REPORT_STATUSES: ReportStatus[] = ['PENDING', 'IN_PROGRESS', 'RESOLVED', 'DISMISSED'];
const REPORT_TYPES: ReportType[] = ['BUG', 'CONTENT', 'SPAM', 'OTHER'];

function toReportStatus(v?: string): ReportStatus | undefined {
  return REPORT_STATUSES.includes(v as ReportStatus) ? (v as ReportStatus) : undefined;
}
function toReportType(v?: string): ReportType | undefined {
  return REPORT_TYPES.includes(v as ReportType) ? (v as ReportType) : undefined;
}

const STATUS_TONE: Record<ReportStatus, string> = {
  PENDING:     styles.toneAmber,
  IN_PROGRESS: styles.toneIndigo,
  RESOLVED:    styles.toneGreen,
  DISMISSED:   styles.toneNeutral,
};

const TYPE_ICON: Record<ReportType, React.ReactNode> = {
  BUG:     <Bug size={13} aria-hidden="true" />,
  CONTENT: <FileText size={13} aria-hidden="true" />,
  SPAM:    <AlertTriangle size={13} aria-hidden="true" />,
  OTHER:   <HelpCircle size={13} aria-hidden="true" />,
};

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  const params = await searchParams;

  let data;
  try {
    const res = await getReports({
      page: params.page ? Number(params.page) : 1,
      status: toReportStatus(params.status),
      type: toReportType(params.type),
    });
    data = res;
  } catch {
    data = null;
  }

  const reports = data?.data ?? [];
  const meta = data?.meta ?? null;

  async function handleResolve(formData: FormData) {
    'use server';
    const id = formData.get('id') as string;
    if (id) await resolveReport(id);
  }

  return (
    <div className={styles.container}>
      <PageHeader
        title="Reports"
        subtitle={
          meta ? `${meta.total} report${meta.total !== 1 ? 's' : ''}` : 'Bug reports and content flags from visitors'
        }
        breadcrumb={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Reports' }]}
      />

      {reports.length === 0 ? (
        <BentoSurface as="div" variant="card" className={styles.empty}>
          <p className={styles.emptyText}>No reports found.</p>
        </BentoSurface>
      ) : (
        <div className={styles.list}>
          {reports.map((report) => (
            <BentoSurface key={report.id} as="article" variant="card" spotlightSize={360} className={styles.row}>
              <div className={styles.rowTop}>
                <div className={styles.typeRow}>
                  <span className={styles.typeIcon}>{TYPE_ICON[report.type]}</span>
                  <span className={styles.typeLabel}>{report.type}</span>
                </div>
                <div className={styles.rowMeta}>
                  <span className={`${styles.badge} ${STATUS_TONE[report.status] ?? styles.toneNeutral}`}>
                    {report.status.replace('_', ' ')}
                  </span>
                  <span className={styles.date}>
                    {new Date(report.createdAt).toLocaleDateString('en-GB', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </span>
                </div>
              </div>

              <p className={styles.description}>
                {report.description.slice(0, 200)}{report.description.length > 200 ? '…' : ''}
              </p>

              {report.url && (
                <p className={styles.urlLine}>URL: {report.url}</p>
              )}

              {report.status === 'PENDING' && (
                <form action={handleResolve}>
                  <input type="hidden" name="id" value={report.id} />
                  <button type="submit" className={styles.resolveBtn}>
                    <CheckCircle2 size={12} aria-hidden="true" />
                    Mark Resolved
                  </button>
                </form>
              )}
            </BentoSurface>
          ))}
        </div>
      )}
    </div>
  );
}
