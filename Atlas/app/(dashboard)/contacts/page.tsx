import { Mail, MailOpen, MessageSquare, Archive } from 'lucide-react';
import { PageHeader } from '@/components/page-header/PageHeader';
import { BentoSurface } from '@/components/bento-effect/BentoSurface';
import { getContacts, type ContactStatus } from '@/lib/api/contacts';
import styles from './page.module.css';

interface ContactsPageProps {
  searchParams: Promise<{ page?: string; status?: string }>;
}

const CONTACT_STATUSES: ContactStatus[] = ['UNREAD', 'READ', 'REPLIED', 'ARCHIVED'];

function toContactStatus(v?: string): ContactStatus | undefined {
  return CONTACT_STATUSES.includes(v as ContactStatus) ? (v as ContactStatus) : undefined;
}

const STATUS_TONE: Record<ContactStatus, string> = {
  UNREAD:   styles.toneAmber,
  READ:     styles.toneNeutral,
  REPLIED:  styles.toneGreen,
  ARCHIVED: styles.toneNeutral,
};

const STATUS_ICON: Record<ContactStatus, React.ReactNode> = {
  UNREAD:   <Mail size={10} aria-hidden="true" />,
  READ:     <MailOpen size={10} aria-hidden="true" />,
  REPLIED:  <MessageSquare size={10} aria-hidden="true" />,
  ARCHIVED: <Archive size={10} aria-hidden="true" />,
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
    <div className={styles.container}>
      <PageHeader
        title="Contacts"
        subtitle={
          meta ? `${meta.total} message${meta.total !== 1 ? 's' : ''}` : 'Incoming messages from your contact form'
        }
        breadcrumb={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Contacts' }]}
      />

      {contacts.length === 0 ? (
        <BentoSurface as="div" variant="card" className={styles.empty}>
          <p className={styles.emptyText}>No messages found.</p>
        </BentoSurface>
      ) : (
        <div className={styles.list}>
          {contacts.map((contact) => (
            <BentoSurface
              key={contact.id}
              as="article"
              variant="card"
              spotlightSize={360}
              className={`${styles.row} ${contact.status === 'UNREAD' ? styles.rowUnread : ''}`}
            >
              <div className={styles.rowTop}>
                <div className={styles.sender}>
                  <span className={styles.senderName}>{contact.name}</span>
                  <span className={styles.senderEmail}>{contact.email}</span>
                </div>
                <div className={styles.rowMeta}>
                  <span className={`${styles.badge} ${STATUS_TONE[contact.status] ?? styles.toneNeutral}`}>
                    {STATUS_ICON[contact.status]}
                    {contact.status}
                  </span>
                  <span className={styles.date}>
                    {new Date(contact.createdAt).toLocaleDateString('en-GB', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </span>
                </div>
              </div>

              <p className={styles.subject}>
                <span className={styles.subjectLabel}>Subject: </span>
                {contact.subject}
              </p>

              <p className={styles.message}>
                {contact.message.slice(0, 160)}{contact.message.length > 160 ? '…' : ''}
              </p>
            </BentoSurface>
          ))}
        </div>
      )}
    </div>
  );
}
