import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';

import 'clinical-cui/styles/tokens.css';
import { PatientBanner } from 'clinical-cui/patient/PatientBanner/PatientBanner';
import { MedicationLine } from 'clinical-cui/medications/MedicationLine/MedicationLine';
import { DecisionSupportStatusIndicator } from 'clinical-cui/administration/DecisionSupportStatusIndicator/DecisionSupportStatusIndicator';
import 'clinical-cui/patient/LabelledValue/LabelledValue.css';
import 'clinical-cui/patient/PatientNameDisplay/PatientNameDisplay.css';
import 'clinical-cui/patient/NhsNumberDisplay/NhsNumberDisplay.css';
import 'clinical-cui/patient/GenderDisplay/GenderDisplay.css';
import 'clinical-cui/patient/AddressDisplay/AddressDisplay.css';
import 'clinical-cui/patient/TelephoneNumberDisplay/TelephoneNumberDisplay.css';
import 'clinical-cui/patient/PatientBanner/PatientBanner.css';
import 'clinical-cui/patient/PatientIdentifierDisplay/PatientIdentifierDisplay.css';
import 'clinical-cui/patient/ProtectionFlagInput/ProtectionFlagInput.css';
import 'clinical-cui/patient/MyHealthRecordStatus/MyHealthRecordStatus.css';
import 'clinical-cui/medications/MedicationLine/MedicationLine.css';
import 'clinical-cui/administration/NilByMouthBanner/NilByMouthBanner.css';
import 'clinical-cui/administration/DecisionSupportChangeToast/DecisionSupportChangeToast.css';
import 'clinical-cui/administration/DecisionSupportStatusIndicator/DecisionSupportStatusIndicator.css';
import './demo.css';

function Patient({ alternate }: { alternate: boolean }) {
  return (
    <PatientBanner
      region="GB"
      name={{ familyName: 'Example', givenName: 'Rosa', title: 'Ms' }}
      dateOfBirth="1982-07-14"
      now="2026-12-18"
      gender="Female"
      nhsNumber={alternate ? null : '9990000018'}
      address={{ lines: ['1 Example Lane'], town: 'Sampleton' }}
      contacts={{ mobile: '07700 900555', email: 'rosa@example.org' }}
      allergies={{ status: 'known', items: [{ name: 'Latex', lastUpdated: '2025-06-23' }] }}
    />
  );
}

function Medicine({ alternate }: { alternate: boolean }) {
  return (
    <MedicationLine
      block
      region="GB"
      genericName="example compound"
      brandName="Demo"
      strength={{ kind: 'simple', values: [10], unit: 'mg' }}
      form="tablet"
      dose={{ value: 1, unit: 'tablet' }}
      route="oral"
      frequency="once daily"
      layout={alternate ? 'multiline' : 'sentence'}
      lineBreaks={['strength', 'form', 'dose', 'route', 'frequency']}
    />
  );
}

function Support({ alternate }: { alternate: boolean }) {
  return (
    <DecisionSupportStatusIndicator
      defaultExpanded
      services={[
        { id: 'dose', name: 'Dose checks', state: alternate ? 'running' : 'notRunning' },
        { id: 'allergy', name: 'Allergy checks', state: 'running' },
        { id: 'interaction', name: 'Interactions', state: 'running' },
      ]}
    />
  );
}

const examples = {
  patient: { component: Patient, label: 'NHS number', options: ['Recorded', 'Missing'] },
  medicine: { component: Medicine, label: 'Layout', options: ['Sentence', 'Multiple lines'] },
  support: { component: Support, label: 'Services', options: ['One stopped', 'All running'] },
};
const selected = new URLSearchParams(location.search).get('example');
const key = selected === 'medicine' || selected === 'support' ? selected : 'patient';
const { component: Component, label, options } = examples[key];
const embedded = window.parent !== window;

function Example() {
  const [alternate, setAlternate] = useState(false);
  return (
    <>
      {!embedded && <p>Synthetic data for demonstration only. <a href="NOTICES.txt">Licences and credits</a></p>}
      <div className="preview" aria-live="polite" aria-atomic="true">
        <Component alternate={alternate} />
      </div>
      <div className="choices" role="radiogroup" aria-label={label}>
        <span>{label}</span>
        <div>
          {options.map((option, i) => (
            <label key={option}>
              <input type="radio" name="variant" value={option}
                checked={alternate === Boolean(i)} onChange={() => setAlternate(Boolean(i))} />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </div>
    </>
  );
}

const host = document.getElementById('example')!;
createRoot(host).render(<Example />);
if (embedded) {
  const resize = new ResizeObserver(() => {
    const height = Math.ceil(host.getBoundingClientRect().height);
    if (height) window.parent.postMessage({ type: 'cui:resize', height }, '*');
  });
  resize.observe(host);
}
