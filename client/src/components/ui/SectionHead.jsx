export default function SectionHead({
  eyebrow,
  title,
  lead,
  aside,
  titleId,
  as: Heading = 'h2',
  tone = 'default',
}) {
  return (
    <div className="section-head">
      <div>
        {eyebrow && (
          <p className={`eyebrow${tone === 'dark' ? ' eyebrow--on-dark' : ''}`}>{eyebrow}</p>
        )}
        <Heading className="display-3" id={titleId}>
          {title}
        </Heading>
        {lead && <p className={`lead${tone === 'dark' ? ' on-dark' : ''}`} style={{ marginTop: '1rem' }}>{lead}</p>}
      </div>
      {aside && <div className="section-head__aside">{aside}</div>}
    </div>
  );
}
