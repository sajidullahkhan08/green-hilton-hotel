export default function Plaque({ tone = 'default', coordinates, className = '' }) {
  const toneClass =
    tone === 'dark' ? ' plaque--dark' : tone === 'signal' ? ' plaque--signal' : '';

  return (
    <span className={`plaque${toneClass} ${className}`.trim()}>
      <span className="plaque__dot" aria-hidden="true" />
      {coordinates ? (
        <span>{coordinates}</span>
      ) : (
        <>
          <span>N 34°46′</span>
          <span className="plaque__sep" aria-hidden="true" />
          <span>E 72°50′</span>
          <span className="plaque__sep" aria-hidden="true" />
          <span>6,500 ft</span>
        </>
      )}
    </span>
  );
}
