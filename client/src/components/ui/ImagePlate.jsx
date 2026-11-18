import TopoField from './TopoField';

export default function ImagePlate({
  src,
  alt = '',
  ratio = '',
  caption = '',
  fallbackLabel = 'Field plate',
  className = '',
  children,
  loading = 'lazy',
}) {
  const ratioClass = ratio ? ` imageplate--${ratio}` : '';

  return (
    <div className={`imageplate${ratioClass} ${className}`.trim()}>
      {src ? (
        <img src={src} alt={alt} loading={loading} decoding="async" />
      ) : (
        <>
          <div className="imageplate__fallback" aria-hidden="true">
            <TopoField />
          </div>
          <span className="imageplate__caption">{fallbackLabel}</span>
        </>
      )}
      {caption && src && <span className="imageplate__caption">{caption}</span>}
      {children}
    </div>
  );
}
