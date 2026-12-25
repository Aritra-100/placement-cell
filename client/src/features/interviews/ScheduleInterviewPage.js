import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { createInterview, getInterview, updateInterview } from './interviewsApi';
import { errorStyle, readFormError } from '../auth/formHelpers';
import { toLocalInput } from '../common/format';

const EMPTY = { round: '1', scheduledAt: '', durationMin: '60', mode: 'online', meetingLink: '', location: '' };

export default function ScheduleInterviewPage() {
  const { id } = useParams(); // present when rescheduling
  const [params] = useSearchParams();
  const applicationId = params.get('applicationId');
  const editing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!editing) return undefined;
    let cancelled = false;
    getInterview(id)
      .then((i) => {
        if (cancelled) return;
        setForm({
          round: String(i.round), scheduledAt: toLocalInput(i.scheduledAt), durationMin: String(i.durationMin),
          mode: i.mode, meetingLink: i.meetingLink || '', location: i.location || '',
        });
        setLoading(false);
      })
      .catch((err) => !cancelled && setLoadError(err.message));
    return () => { cancelled = true; };
  }, [editing, id]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const problems = {};
    if (!form.scheduledAt) problems.scheduledAt = 'Choose the date and time';
    else if (new Date(form.scheduledAt) <= new Date()) problems.scheduledAt = 'The time must be in the future';
    if (form.mode === 'online' && !/^https?:\/\/\S+$/i.test(form.meetingLink.trim())) problems.meetingLink = 'Enter the meeting link (https://...)';
    if (form.mode === 'offline' && !form.location.trim()) problems.location = 'Enter the venue';
    setFieldErrors(problems);
    if (Object.keys(problems).length) return;

    const body = {
      scheduledAt: new Date(form.scheduledAt).toISOString(),
      durationMin: Number(form.durationMin),
      mode: form.mode,
    };
    if (form.mode === 'online') body.meetingLink = form.meetingLink.trim();
    else body.location = form.location.trim();

    setSubmitting(true);
    try {
      if (editing) {
        await updateInterview(id, body);
      } else {
        await createInterview({ ...body, applicationId, round: Number(form.round) });
      }
      navigate('/interviews', { replace: true });
    } catch (err) {
      const messages = {
        APPLICATION_NOT_SHORTLISTED: 'Only shortlisted candidates can be interviewed.',
        SCHEDULE_CONFLICT: 'The student already has an interview at that time. Choose another time.',
        ROUND_ALREADY_SCHEDULED: 'This round is already scheduled for the candidate.',
      };
      const { message, fieldErrors: fe } = readFormError(err);
      setError(messages[err.code] || message);
      setFieldErrors(fe);
      setSubmitting(false);
    }
  };

  if (!editing && !applicationId) {
    return (
      <div>
        <p>Choose a shortlisted candidate first.</p>
        <Link to="/interviews">Back to interviews</Link>
      </div>
    );
  }
  if (loadError) return <p role="alert" style={{ color: '#c0392b' }}>{loadError}</p>;
  if (loading) return <p>Loading...</p>;

  return (
    <div style={{ maxWidth: 560 }}>
      <Link to="/interviews">&larr; Back to interviews</Link>
      <h2 style={{ marginTop: 12 }}>{editing ? 'Reschedule interview' : 'Schedule interview'}</h2>

      <form onSubmit={onSubmit} noValidate>
        {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}

        {!editing && (
          <div className="mb-3">
            <label htmlFor="round" className="form-label">Round</label>
            <input className="form-control" id="round" name="round" type="number" min="1" max="10" value={form.round} onChange={onChange} />
          </div>
        )}

        <div className="mb-3">
          <label htmlFor="scheduledAt" className="form-label">Date and time *</label>
          <input className="form-control" id="scheduledAt" name="scheduledAt" type="datetime-local" value={form.scheduledAt} onChange={onChange} />
          {fieldErrors.scheduledAt && <div style={errorStyle}>{fieldErrors.scheduledAt}</div>}
        </div>

        <div className="mb-3">
          <label htmlFor="durationMin" className="form-label">Duration (minutes)</label>
          <input className="form-control" id="durationMin" name="durationMin" type="number" min="15" max="480" step="5" value={form.durationMin} onChange={onChange} />
        </div>

        <div className="mb-3">
          <label htmlFor="mode" className="form-label">Mode</label>
          <select className="form-control" id="mode" name="mode" value={form.mode} onChange={onChange}>
            <option value="online">Online</option>
            <option value="offline">In person</option>
          </select>
        </div>

        {form.mode === 'online' ? (
          <div className="mb-3">
            <label htmlFor="meetingLink" className="form-label">Meeting link *</label>
            <input className="form-control" id="meetingLink" name="meetingLink" value={form.meetingLink} onChange={onChange} style={{ width: '100%' }} />
            {fieldErrors.meetingLink && <div style={errorStyle}>{fieldErrors.meetingLink}</div>}
          </div>
        ) : (
          <div className="mb-3">
            <label htmlFor="location" className="form-label">Venue *</label>
            <input className="form-control" id="location" name="location" value={form.location} onChange={onChange} style={{ width: '100%' }} />
            {fieldErrors.location && <div style={errorStyle}>{fieldErrors.location}</div>}
          </div>
        )}

        <button type="submit" disabled={submitting}>{submitting ? 'Saving...' : editing ? 'Save changes' : 'Schedule'}</button>
      </form>
    </div>
  );
}