import { useState } from 'react';

export default function ReviewBox({ onDecide, approveLabel = 'Approve', rejectLabel = 'Reject', approveStatus = 'approved', noteLabel = 'Note (required when rejecting)' }) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const decide = async (status) => {
    if (status === 'rejected' && !note.trim()) {
      setError('Please write the reason for rejecting.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      await onDecide(status, note);
      setNote('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ marginTop: 10 }}>
      <input
        type="text"
        placeholder={noteLabel}
        maxLength={300}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        style={{ width: '100%', marginBottom: 8 }}
      />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" disabled={busy} onClick={() => decide(approveStatus)}>{approveLabel}</button>
        <button type="button" disabled={busy} onClick={() => decide('rejected')}>{rejectLabel}</button>
      </div>
      {error && <p role="alert" style={{ color: '#c0392b', marginBottom: 0 }}>{error}</p>}
    </div>
  );
}