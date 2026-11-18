import Icon from './Icon';

export default function EmptyState({ icon = 'mountain', eyebrow, title, children, action }) {
  return (
    <div className="empty">
      <span className="empty__mark">
        <Icon name={icon} />
      </span>
      {eyebrow && <span className="empty__eyebrow">{eyebrow}</span>}
      <h3 className="empty__title">{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}
