export default function ModalForm({ title, children, onSubmit, onClose, submitLabel = 'Guardar' }) {
  return (
    <div className="modal-backdrop">
      <form className="modal" onSubmit={onSubmit}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button type="button" className="ghost" onClick={onClose}>Cerrar</button>
        </div>
        <div className="form-grid">{children}</div>
        <div className="modal-actions">
          <button type="button" className="secondary" onClick={onClose}>Cancelar</button>
          <button type="submit">{submitLabel}</button>
        </div>
      </form>
    </div>
  );
}

export function Field({ label, ...props }) {
  return <label>{label}<input {...props} /></label>;
}

export function SelectField({ label, children, ...props }) {
  return <label>{label}<select {...props}>{children}</select></label>;
}
