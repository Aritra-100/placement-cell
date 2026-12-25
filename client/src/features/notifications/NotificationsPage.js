import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listNotifications, markAllRead, markRead, removeNotification } from './notificationsApi';
import { announceNotificationChange } from './useUnreadCount';
import { useAuth } from '../auth/AuthContext';
import Pager from '../coordinator/Pager';
import { cardStyle } from '../jobs/jobHelpers';
import { formatDateTime } from '../common/format';

function targetFor(n, role) {
  const map = {
    Application: { student: '/student/applications', recruiter: '/recruiter/jobs', coordinator: '/coordinator/applications' },
    Interview: { student: '/interviews', recruiter: '/interviews', coordinator: '/interviews' },
    Job: { student: '/student/jobs', recruiter: '/recruiter/jobs', coordinator: '/coordinator/jobs' },
    Company: { recruiter: '/recruiter/profile', coordinator: '/coordinator/companies' },
    Announcement: { student: '/announcements', recruiter: '/announcements', coordinator: '/announcements', dev: '/announcements' },
  };
  return map[n.relatedType]?.[role] || null;
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, error: '', items: [], meta: null });

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    return listNotifications({ page, limit: 15, unread: unreadOnly ? 'true' : undefined })
      .then((res) => setState({ loading: false, error: '', items: res.data, meta: res.meta }))
      .catch((err) => setState({ loading: false, error: err.message, items: [], meta: null }));
  }, [page, unreadOnly]);

  useEffect(() => {
    load();
  }, [load]);

  const open = async (n) => {
    if (!n.readAt) {
      await markRead(n.id).catch(() => {});
      announceNotificationChange();
    }
    const to = targetFor(n, user.role);
    if (to) navigate(to);
    else load();
  };

  const onReadAll = async () => {
    await markAllRead();
    announceNotificationChange();
    load();
  };

  const onDelete = async (n) => {
    await removeNotification(n.id);
    announceNotificationChange();
    load();
  };

  const { loading, error, items, meta } = state;

  return (
    <div style={{ maxWidth: 760 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ margin: 0 }}>Notifications</h2>
        <button type="button" onClick={onReadAll}>Mark all as read</button>
      </div>

      <label style={{ display: 'block', margin: '12px 0' }}>
        <input type="checkbox" checked={unreadOnly} onChange={(e) => { setUnreadOnly(e.target.checked); setPage(1); }} /> Show unread only
      </label>

      {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !error && items.length === 0 && <p>You have no notifications.</p>}

      {items.map((n) => (
        <div
          key={n.id}
          style={{ ...cardStyle, borderLeft: n.readAt ? '1px solid #bfdbfe' : '5px solid #dc2626', display: 'flex', justifyContent: 'space-between', gap: 12 }}
        >
          <div style={{ cursor: 'pointer', flex: 1 }} onClick={() => open(n)}>
            <div style={{ fontWeight: n.readAt ? 400 : 700 }}>{n.title}</div>
            <div>{n.message}</div>
            <div style={{ fontSize: '0.8rem', opacity: 0.7, marginTop: 4 }}>{formatDateTime(n.createdAt)}</div>
          </div>
          <button type="button" onClick={() => onDelete(n)} aria-label="Delete notification">Delete</button>
        </div>
      ))}
      <Pager meta={meta} page={page} setPage={setPage} />
    </div>
  );
}