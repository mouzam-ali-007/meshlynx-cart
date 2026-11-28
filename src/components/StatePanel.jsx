/** Shared empty / error / not-found panel so these states look consistent. */
export default function StatePanel({ icon = '🛍️', title, message, action, role }) {
  return (
    <div className="state-panel" role={role}>
      <div className="state-panel__icon" aria-hidden="true">{icon}</div>
      <h2>{title}</h2>
      {message && <p>{message}</p>}
      {action}
    </div>
  );
}
