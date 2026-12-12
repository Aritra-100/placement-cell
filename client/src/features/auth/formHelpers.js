export function readFormError(err) {
  const fieldErrors = {};
  if (Array.isArray(err.details)) {
    for (const d of err.details) {
      if (d.field && !fieldErrors[d.field]) fieldErrors[d.field] = d.message;
    }
  }
  const hasFields = Object.keys(fieldErrors).length > 0;
  let message = hasFields ? '' : err.message || 'Something went wrong. Please try again.';
  if (err.status === 429) message = 'Too many attempts. Please wait a few minutes and try again.';
  if (err instanceof TypeError) message = 'Cannot reach the server. Is it running?'; 
  return { message, fieldErrors };
}

export const errorStyle = { color: '#b3261e', fontSize: '0.875rem', marginTop: 4 };