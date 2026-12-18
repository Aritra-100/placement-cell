export default function Pager({ meta, page, setPage }) {
  if (!meta || meta.totalPages <= 1) return null;
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 8 }}>
      <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span>Page {meta.page} of {meta.totalPages}</span>
      <button type="button" disabled={!meta.hasNext} onClick={() => setPage(page + 1)}>Next</button>
    </div>
  );
}