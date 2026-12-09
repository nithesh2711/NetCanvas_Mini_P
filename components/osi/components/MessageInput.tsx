"use client";

const PRESETS = ["Hello, NetCanvas!", "GET /index.html", "Ping from A to B"];

export default function MessageInput({ value, onChange, disabled, id = "nc-osi-message" }: {
  value: string; onChange: (value: string) => void; disabled: boolean; id?: string;
}) {
  return (
    <div className="nc-osi-message">
      <label htmlFor={id}>Message to send</label>
      <input id={id} type="text" value={value} maxLength={48} disabled={disabled} placeholder="Type a message…"
        onChange={(event) => onChange(event.target.value)} />
      <div className="nc-osi-chip-row">{PRESETS.map((preset) => <button key={preset} type="button" className="nc-osi-pill" disabled={disabled} onClick={() => onChange(preset)}>{preset}</button>)}</div>
      {disabled && <small className="nc-osi-muted">Reset the simulation to change the message.</small>}
    </div>
  );
}
