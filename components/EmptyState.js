// Nothing to show: what happened, and where to go next
const EmptyState = ({ title, text, children }) => (
  <div className="gutter mx-auto flex max-w-lg flex-col items-center py-28 text-center">
    <h1>{title}</h1>
    {text && <p className="mt-3 text-mute">{text}</p>}
    {children && <div className="mt-8">{children}</div>}
  </div>
);

export default EmptyState;
