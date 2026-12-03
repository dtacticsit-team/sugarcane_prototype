import React, { useState } from 'react';
import { Bell, CheckCheck, ArrowRight } from 'lucide-react';
import { usePrototype } from '../context/PrototypeContext';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { StatusBadge } from '../components/ui/StatusBadge';

export function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead, navigateTo } = usePrototype();
  const [filter, setFilter] = useState('ALL');

  const items = filter === 'UNREAD' ? notifications.filter((n) => n.unread) : notifications;

  return (
    <div>
      <PageHeader
        eyebrow="SIMULATED WORKFLOW ALERTS"
        title="Notifications Center"
        subtitle="Simulated system notifications for exceptions, targets, and approvals (no external SMS/email sent)."
        actions={
          <>
            <button
              type="button"
              className={`btn ${filter === 'ALL' ? 'primary' : 'secondary'}`}
              onClick={() => setFilter('ALL')}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              className={`btn ${filter === 'UNREAD' ? 'primary' : 'secondary'}`}
              onClick={() => setFilter('UNREAD')}
            >
              Unread ({notifications.filter((n) => n.unread).length})
            </button>
            <button type="button" className="btn secondary" onClick={markAllNotificationsRead}>
              <CheckCheck size={14} /> Mark All Read
            </button>
          </>
        }
      />

      <section className="panel">
        {items.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="You are all caught up"
            description="No unread notifications in the current demo session."
          />
        ) : (
          <div className="activity-list">
            {items.map((n) => (
              <div className="activity-row" key={n.id} style={{ padding: '14px 16px' }}>
                <div className={`activity-icon ${n.unread ? 'amber' : ''}`}>
                  <Bell size={15} />
                </div>
                <div className="activity-copy">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <b>{n.title}</b>
                    <StatusBadge status={n.unread ? 'Pending' : 'Completed'} />
                  </div>
                  <span style={{ whiteSpace: 'normal', marginTop: 3 }}>{n.message}</span>
                  <span style={{ marginTop: 3 }}>
                    {n.time || new Date(n.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {n.unread && (
                    <button
                      type="button"
                      className="btn small secondary"
                      onClick={() => markNotificationRead(n.id)}
                    >
                      Mark read
                    </button>
                  )}
                  {n.targetPage && (
                    <button
                      type="button"
                      className="btn small primary"
                      onClick={() => {
                        markNotificationRead(n.id);
                        navigateTo(n.targetPage);
                      }}
                    >
                      Open <ArrowRight size={13} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
