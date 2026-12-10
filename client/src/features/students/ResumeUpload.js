import { useState } from 'react';
import { errorStyle, readFormError } from '../auth/fromHelpers';
import { MAX_RESUME_BYTES } from './studentConstants';
import { downloadResume, uploadResume } from './studentsApi';

// props: profile (can be null), onUploaded(profile)
export default function ResumeUpload({ profile, onUploaded }) {
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const resume = profile?.resume;

  const onPick = (e) => {
    setError('');
    setMessage('');
    const picked = e.target.files[0] || null;
    if (picked) {
      const ext = picked.name.split('.').pop().toLowerCase();
      if (!['pdf', 'docx'].includes(ext)) {
        setError('Only PDF or DOCX files are allowed.');
        e.target.value = '';
        setFile(null);
        return;
      }
      if (picked.size > MAX_RESUME_BYTES) {
        setError('The file is larger than 5 MB.');
        e.target.value = '';
        setFile(null);
        return;
      }
    }
    setFile(picked);
  };

  const onUpload = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const updated = await uploadResume(file);
      onUploaded(updated);
      setFile(null);
      setMessage('Resume uploaded.');
    } catch (err) {
      setError(readFormError(err).message);
    } finally {
      setBusy(false);
    }
  };

  const onDownload = async () => {
    setError('');
    try {
      await downloadResume(resume.originalName);
    } catch (err) {
      setError(readFormError(err).message);
    }
  };

  return (
    <section style={{ marginTop: 32 }}>
      <h3>Resume</h3>

      {!profile && <p>Save your profile above first, then you can upload your resume.</p>}

      {resume?.originalName && (
        <p>
          Current resume: <strong>{resume.originalName}</strong>{' '}
          ({Math.round(resume.size / 1024)} KB, uploaded {new Date(resume.uploadedAt).toLocaleDateString()}){' '}
          <button type="button" onClick={onDownload}>Download</button>
        </p>
      )}

      {profile && (
        <div>
          <input type="file" accept=".pdf,.docx" onChange={onPick} />
          <button type="button" onClick={onUpload} disabled={!file || busy} style={{ marginLeft: 8 }}>
            {busy ? 'Uploading...' : resume ? 'Replace resume' : 'Upload resume'}
          </button>
          <div style={{ fontSize: '0.85rem', marginTop: 4 }}>PDF or DOCX, up to 5 MB.</div>
        </div>
      )}

      {message && <p style={{ color: '#1b6e3c' }}>{message}</p>}
      {error && <p role="alert" style={errorStyle}>{error}</p>}
    </section>
  );
}