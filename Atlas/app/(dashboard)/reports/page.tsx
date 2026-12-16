import { Bug, FileText, AlertTriangle, HelpCircle, CheckCircle2 } from 'lucide-react';
import { getReports, type ReportStatus, type ReportType } from '../../../lib/api/reports';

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

const TYPE_ICON: Record<string, React.ReactNode> = {
  BUG:     <Bug size={14} />,
  CONTENT: <FileText size={14} />,
  SPAM:    <AlertTriangle size={14} />,
  OTHER:   <HelpCircle size={14} />,
};

const STATUS_COLOR: Record<string, { bg: string; text: string }> = {
  PENDING:     { bg: 'rgba(245,185,66,0.1)',  text: '#F5B942' },
  IN_PROGRESS: { bg: 'rgba(134,118,217,0.1)', text: '#8676D9' },
  RESOLVED:    { bg: 'rgba(92,107,192,0.1)',  text: '#5C6BC0' },
  DISMISSED:   { bg: 'rgba(228,224,220,0.05)', text: 'rgba(228,224,220,0.3)' },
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

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="font-zzz text-white" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
          Reports
        </h1>
        <p className="font-body" style={{ color: 'rgba(228,224,220,0.5)', fontSize: '0.9rem' }}>
          Bug reports and content flags submitted by visitors.
          {meta && <span className="font-mono" style={{ marginLeft: '0.5rem', color: 'rgba(228,224,220,0.3)' }}>({meta.total} total)</span>}
        </p>
      </div>

      {reports.length === 0 ? (
        <div style={{ padding: '4rem', textAlign: 'center', color: 'rgba(228,224,220,0.3)', fontSize: '0.875rem' }} className="font-mono">
          No reports found.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {reports.map((report) => {
            const colors = STATUS_COLOR[report.status] ?? STATUS_COLOR.PENDING;
            return (
              <div
                key={report.id}
                style={{
                  background: '#17171B', border: '1px solid rgba(228,224,220,0.06)',
                  borderRadius: '10px', padding: '1.25rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ color: 'rgba(228,224,220,0.5)' }}>
                      {TYPE_ICON[report.type]}
                    </span>
                    <span className="font-mono" style={{ fontSize: '0.8rem', color: 'rgba(228,224,220,0.6)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {report.type}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span
                      className="font-mono"
                      style={{
                        fontSize: '0.7rem', padding: '0.2rem 0.5rem', borderRadius: '4px',
                        background: colors.bg, color: colors.text,
                      }}
                    >
                      {report.status.replace('_', ' ')}
                    </span>
                    <span className="font-mono" style={{ fontSize: '0.7rem', color: 'rgba(228,224,220,0.25)' }}>
                      {new Date(report.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                </div>

                <p className="font-body" style={{ fontSize: '0.85rem', color: 'rgba(228,224,220,0.6)', lineHeight: 1.6, marginBottom: '0.75rem' }}>
                  {report.description.slice(0, 200)}{report.description.length > 200 ? '…' : ''}
                </p>

                {report.url && (
                  <p className="font-mono" style={{ fontSize: '0.75rem', color: 'rgba(228,224,220,0.3)', marginBottom: '0.75rem' }}>
                    URL: {report.url}
                  </p>
                )}

                {report.status === 'PENDING' && (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <form action={`/api/reports/${report.id}/resolve`} method="POST">
                      <button
                        type="submit"
                        style={{
                          display: 'flex', alignItems: 'center', gap: '0.375rem',
                          background: 'rgba(92,107,192,0.1)', border: '1px solid rgba(92,107,192,0.2)',
                          color: '#5C6BC0', padding: '0.375rem 0.75rem', borderRadius: '6px',
                          fontSize: '0.75rem', cursor: 'pointer',
                        }}
                        className="font-mono"
                      >
                        <CheckCircle2 size={12} /> Mark Resolved
                      </button>
                    </form>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
