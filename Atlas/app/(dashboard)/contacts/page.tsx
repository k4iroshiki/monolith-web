import { Mail, MailOpen, MessageSquare, Archive } from 'lucide-react';
import { getContacts, type ContactStatus } from '../../../lib/api/contacts';

interface ContactsPageProps {
  searchParams: Promise<{ page?: string; status?: string }>;
}

const CONTACT_STATUSES: ContactStatus[] = ['UNREAD', 'READ', 'REPLIED', 'ARCHIVED'];

function toContactStatus(v?: string): ContactStatus | undefined {
  return CONTACT_STATUSES.includes(v as ContactStatus) ? (v as ContactStatus) : undefined;
}

const STATUS_COLOR: Record<string, { bg: string; text: string }> = {
  UNREAD:   { bg: 'rgba(253,138,52,0.1)', text: '#FD8A34' },
  READ:     { bg: 'rgba(228,224,220,0.06)', text: 'rgba(228,224,220,0.4)' },
  REPLIED:  { bg: 'rgba(92,107,192,0.1)', text: '#5C6BC0' },
  ARCHIVED: { bg: 'rgba(228,224,220,0.04)', text: 'rgba(228,224,220,0.25)' },
};

const STATUS_ICON: Record<string, React.ReactNode> = {
  UNREAD:   <Mail size={12} />,
  READ:     <MailOpen size={12} />,
  REPLIED:  <MessageSquare size={12} />,
  ARCHIVED: <Archive size={12} />,
};

export default async function ContactsPage({ searchParams }: ContactsPageProps) {
  const params = await searchParams;

  let data;
  try {
    const res = await getContacts({
      page: params.page ? Number(params.page) : 1,
      status: toContactStatus(params.status),
    });
    data = res;
  } catch {
    data = null;
  }

  const contacts = data?.data ?? [];
  const meta = data?.meta ?? null;

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="font-zzz text-white" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
          Contacts
        </h1>
        <p className="font-body" style={{ color: 'rgba(228,224,220,0.5)', fontSize: '0.9rem' }}>
          Incoming messages from your portfolio contact form.
          {meta && <span className="font-mono" style={{ marginLeft: '0.5rem', color: 'rgba(228,224,220,0.3)' }}>({meta.total} total)</span>}
        </p>
      </div>

      {contacts.length === 0 ? (
        <div className="font-mono" style={{ padding: '4rem', textAlign: 'center', color: 'rgba(228,224,220,0.3)', fontSize: '0.875rem' }}>
          No messages found.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {contacts.map((contact) => {
            const colors = STATUS_COLOR[contact.status] ?? STATUS_COLOR.READ;
            return (
              <div
                key={contact.id}
                style={{
                  background: '#17171B', border: '1px solid rgba(228,224,220,0.06)',
                  borderRadius: '10px', padding: '1.25rem',
                  borderLeft: contact.status === 'UNREAD' ? '3px solid #FD8A34' : '3px solid transparent',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div>
                    <span className="font-body text-white" style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                      {contact.name}
                    </span>
                    <span className="font-mono" style={{ fontSize: '0.75rem', color: 'rgba(228,224,220,0.4)', marginLeft: '0.75rem' }}>
                      {contact.email}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span
                      className="font-mono"
                      style={{
                        display: 'flex', alignItems: 'center', gap: '0.3rem',
                        fontSize: '0.7rem', padding: '0.2rem 0.5rem', borderRadius: '4px',
                        background: colors.bg, color: colors.text,
                      }}
                    >
                      {STATUS_ICON[contact.status]}
                      {contact.status}
                    </span>
                    <span className="font-mono" style={{ fontSize: '0.7rem', color: 'rgba(228,224,220,0.25)' }}>
                      {new Date(contact.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                </div>
                <p className="font-body" style={{ fontSize: '0.85rem', color: 'rgba(228,224,220,0.6)', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 600 }}>Re: </span>{contact.subject}
                </p>
                <p className="font-body" style={{ fontSize: '0.8rem', color: 'rgba(228,224,220,0.4)', lineHeight: 1.5 }}>
                  {contact.message.slice(0, 160)}{contact.message.length > 160 ? '…' : ''}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
