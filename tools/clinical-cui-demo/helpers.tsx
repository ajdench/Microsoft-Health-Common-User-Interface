// These public components share a module and example with another control.
// Give each one its own way to explore its behaviour.
import React, { useState } from 'react';
import * as C from 'clinical-cui/index';

function Settings() {
  const { language, timeZone } = C.useClinicalLocale();
  return <output>{language} · {timeZone}</output>;
}

function Locale() {
  const [region, setRegion] = useState<C.ClinicalRegion>('GB');
  return (
    <div className="cui-gallery-group">
      <label>Region
        <select value={region} onChange={e => setRegion(e.target.value as C.ClinicalRegion)}>
          <option value="GB">Great Britain</option>
          <option value="AU">Australia</option>
          <option value="NZ">New Zealand</option>
        </select>
      </label>
      <C.ClinicalLocaleProvider region={region}><Settings /></C.ClinicalLocaleProvider>
    </div>
  );
}

function Hidden() {
  const [details, setDetails] = useState(false);
  return (
    <div className="cui-gallery-group">
      <C.Button aria-expanded={details} onClick={() => setDetails(!details)}>
        {details ? 'Hide' : 'Show'}<C.VisuallyHidden> referral details</C.VisuallyHidden>
      </C.Button>
      {details && <span>Referral to the example team</span>}
      <output>Screen readers announce “{details ? 'Hide' : 'Show'} referral details”.</output>
    </div>
  );
}

function Span() {
  const [full, setFull] = useState(true);
  return (
    <>
      <p className="cui-gallery-tip">Use a wide frame to see both columns.</p>
      <C.Button aria-pressed={full} onClick={() => setFull(!full)}>Full width for notes</C.Button>
      <C.FormGrid columns={2}>
        <C.FormField label="Team"><C.TextInput defaultValue="Example team" /></C.FormField>
        <C.FormGridSpan span={full ? 'full' : 1}>
          <C.FormField label="Notes"><C.TextInput defaultValue="Book a follow-up call" /></C.FormField>
        </C.FormGridSpan>
      </C.FormGrid>
    </>
  );
}

function Key() {
  const [long, setLong] = useState(false);
  return (
    <div className="cui-gallery-group">
      <label><span>Team <C.RequiredFieldIndicator /></span><input required defaultValue="Example team" /></label>
      <C.RequiredKey>{long ? 'You must complete each field with an asterisk.' : 'Required field'}</C.RequiredKey>
      <C.Button onClick={() => setLong(!long)}>{long ? 'Use short key' : 'Use full explanation'}</C.Button>
    </div>
  );
}

function Marker() {
  const [high, setHigh] = useState(true);
  return (
    <div className="cui-gallery-group">
      <C.OutOfRangeMarker direction={high ? 'high' : 'low'} showText />
      <C.Button onClick={() => setHigh(!high)}>Show {high ? 'low' : 'high'} marker</C.Button>
    </div>
  );
}

function Highlight() {
  const [query, setQuery] = useState('team');
  const text = 'Community team North';
  const start = text.toLowerCase().indexOf(query.toLowerCase());
  return (
    <div className="cui-gallery-group">
      <label>Find text<input value={query} onChange={e => setQuery(e.target.value)} /></label>
      <output><C.SearchHighlight text={text} ranges={query && start >= 0 ? [[start, start + query.length]] : []} /></output>
    </div>
  );
}

function Note() {
  const [exact, setExact] = useState(false);
  return (
    <div className="cui-gallery-group">
      <strong>Example, Catherine</strong>
      <span>Search term “{exact ? 'Catherine' : 'Kathryn'}”</span>
      <C.SearchMatchNote note={exact ? null : 'Sounds like “Kathryn”'} />
      <C.Button onClick={() => setExact(!exact)}>Use {exact ? 'similar' : 'exact'} spelling</C.Button>
    </div>
  );
}

function Notify() {
  const { show, clear } = C.useToast();
  return (
    <>
      <C.Button onClick={() => show({ tone: 'info', title: 'Example notification' })}>Show notification</C.Button>{' '}
      <C.Button onClick={clear}>Clear all</C.Button>
    </>
  );
}

export const helpers = {
  ClinicalLocaleProvider: Locale,
  VisuallyHidden: Hidden,
  FormGridSpan: Span,
  RequiredKey: Key,
  OutOfRangeMarker: Marker,
  SearchHighlight: Highlight,
  SearchMatchNote: Note,
  ToastProvider: () => <C.ToastProvider max={2}><Notify /></C.ToastProvider>,
};

export const dragTips = {
  DragAndDrop: 'Move the call with the handle. Try Space, the arrow keys and Space again.',
  DragHandle: 'Focus the handle. Press Space to start, an arrow key to move and Space to drop.',
  DragAnnouncer: 'Move the call. The text below the slots repeats the live announcement for screen readers.',
  DragPreview: 'Drag the handle with a pointer to see a moving copy of the call.',
  DropRefusal: 'Try to drop the call in the closed Evening slot to see why the move fails.',
};

// The preview mounts this modal in a portal. Closing it must return focus to
// an actual trigger within the sandbox, without ever requesting a credential.
export function AccessExample({children}: {children: React.ReactNode}) {
  const [open, setOpen] = useState(true);
  const [confirmed, setConfirmed] = useState(false);
  const button = React.useRef<HTMLButtonElement>(null);
  function close() {
    setOpen(false);
    requestAnimationFrame(() => button.current?.focus());
  }
  return (
    <>
      <C.Button ref={button} aria-expanded={open} onClick={() => { setConfirmed(false); setOpen(true); }}>Open example dialog</C.Button>
      {confirmed && <p role="status">This was a simulation. No record was opened.</p>}
      {React.cloneElement(children as React.ReactElement<C.BreakGlassDialogProps>, {
        open, onClose: close, onConfirm: () => { setConfirmed(true); close(); },
        stepUpNote: 'Simulation only. Do not enter any personal information.',
      })}
    </>
  );
}
