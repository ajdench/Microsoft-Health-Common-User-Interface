import React, { useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import 'clinical-cui/styles/tokens.css';
import previews from 'cui:previews';
import { AccessExample, dragTips, helpers } from './helpers';
import './gallery.css';

const params = new URLSearchParams(location.search);
const component = params.get('component') ?? 'PatientBanner';
const root = document.getElementById('root')!;
const embedded = window.parent !== window;
document.documentElement.dataset.theme = params.get('theme') === 'dark' ? 'dark' : 'light';
document.getElementById('standalone')!.hidden = embedded;

// The frame has an opaque origin. Messages contain only catalogue information
// and presentation state. Keep all changes to the synthetic data in this frame.
function send(type: string, height?: number) {
  if (embedded) window.parent.postMessage({ type, component: root.dataset.component, height }, '*');
}

function fail() {
  if (root.dataset.error) return;
  root.dataset.error = 'true';
  delete root.dataset.ready;
  root.setAttribute('role', 'alert');
  root.textContent = 'This example could not load. Select another component or reset the example.';
  send('cui:error');
}
window.addEventListener('error', fail);
window.addEventListener('unhandledrejection', fail);
window.addEventListener('keydown', event => {
  if (embedded && event.ctrlKey && event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    send('cui:exit');
  }
}, true);

document.addEventListener('submit', event => event.preventDefault(), true);
document.addEventListener('drop', event => {
  if (event.dataTransfer?.types.includes('Files')) {
    event.preventDefault();
    event.stopPropagation();
  }
}, true);
const feedback = document.getElementById('feedback')!;
let dismiss: number;
function acknowledge(action: string) {
  feedback.textContent = 'Example action “' + action + '”. No data was sent.';
  clearTimeout(dismiss);
  dismiss = window.setTimeout(() => { feedback.textContent = ''; }, 3200);
}

let sampleNumber = 0;
document.addEventListener('click', event => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  if (target.closest('a[href]') && !target.closest('#standalone')) {
    event.preventDefault();
    acknowledge('open link');
  }
  const button = target.closest('button');
  if (button?.type === 'submit' && button.form) {
    // In a sandbox the browser blocks submission before React can validate.
    // Notify the local handler and leave the native action disabled.
    event.preventDefault();
    button.form.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter: button }));
  }
  if (component === 'Button' && button) acknowledge(button.getAttribute('aria-label') || button.innerText);
  if (target instanceof HTMLInputElement && target.type === 'file') {
    // Exercise the real change handler with an empty fixture. Never open a file picker.
    event.preventDefault();
    const image = target.accept === 'image/*';
    const file = new File([], 'example-' + (++sampleNumber) + (image ? '.png' : '.pdf'),
      {type: image ? 'image/png' : 'application/pdf'});
    const transfer = new DataTransfer();
    transfer.items.add(file);
    target.files = transfer.files;
    target.dispatchEvent(new Event('change', { bubbles: true }));
  }
}, true);

function Example({ children }: { children: React.ReactNode }) {
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => send('cui:resize', Math.ceil(root.getBoundingClientRect().height)));
    observer.observe(root);
    root.dataset.ready = 'true';
    send('cui:ready');
    return () => observer.disconnect();
  }, []);
  return <>{children}</>;
}

function mount() {
  const drag = Object.hasOwn(dragTips, component);
  const factory = drag ? 'DragAndDrop' : component;
  const Helper = Object.hasOwn(helpers, component) ? helpers[component] : null;
  if (!Helper && !Object.hasOwn(previews, factory)) return fail();
  root.dataset.component = component;
  document.title = component + ' · Clinical CUI example';
  const tree = createRoot(root);
  const render = (child: React.ReactNode) => tree.render(
    <Example>
      {drag && <p className="cui-gallery-tip">{dragTips[component]}</p>}
      {component === 'FileInput' && <p className="cui-gallery-tip">Choose a file to add an empty example. Local files are disabled.</p>}
      {component === 'BreakGlassDialog' ? <AccessExample>{child}</AccessExample> : child}
    </Example>
  );
  if (Helper) render(<Helper />);
  else previews[factory](render, acknowledge);
}
mount();
