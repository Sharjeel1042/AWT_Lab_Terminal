const Field = ({ label, hint, className = '', children }) => (
  <label className={`block ${className}`}>
    <span className="form-label">{label}</span>
    {children}
    {hint && <span className="hint">{hint}</span>}
  </label>
);

export default Field;
