import BrandMark from './BrandMark';

export default function Wordmark({ tone = 'default', markClassName = 'wordmark__mark' }) {
  return (
    <span className="wordmark">
      <BrandMark className={markClassName} />
      <span className="wordmark__text" style={tone === 'dark' ? { color: 'var(--paper)' } : undefined}>
        <span className="wordmark__name">Green Hilton</span>
        <span className="wordmark__place" style={tone === 'dark' ? { color: 'var(--mist)' } : undefined}>
          Shangla Top · KPK
        </span>
      </span>
    </span>
  );
}
