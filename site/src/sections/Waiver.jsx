import { useState } from 'react';

const CLAUSES = [
  'I understand that BRRRZ is served at −6 °C and may cause sudden, total brain freeze.',
  'I will not blame BRRRZ for sticky fingers, sugar on my shirt or a grin I cannot explain.',
  'I accept that the last sour ring belongs to whoever is holding the pouch.',
  'If I add a shot, I am of legal drinking age and will show my ID without sulking.',
  'I release BRRRZ from all liability for my lazy soul, which is about to wake up.',
];

// Zapp's signed agreement, as a real signup: the document stamps when you sign.
export default function Waiver() {
  const [v, setV] = useState({ name: '', email: '', consent: false });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch('/api/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) });
      const body = await res.json();
      if (!res.ok) { setErrors(body.errors || {}); setStatus('idle'); return; }
      setErrors({});
      setStatus('signed');
    } catch {
      setErrors({ form: 'We could not reach the counter. Try again in a moment.' });
      setStatus('idle');
    }
  };

  const field = (name, label, type = 'text', auto) => (
    <div className="field">
      <label htmlFor={`w-${name}`}>{label}</label>
      <input
        id={`w-${name}`} name={name} type={type} autoComplete={auto} value={v[name]}
        onChange={(e) => setV({ ...v, [name]: e.target.value })}
        aria-invalid={errors[name] ? 'true' : undefined}
        aria-describedby={errors[name] ? `w-${name}-err` : undefined}
      />
      {errors[name] && <p className="field__err" id={`w-${name}-err`}>{errors[name]}</p>}
    </div>
  );

  return (
    <section id="waiver" className="waiver" data-chrome="cream" aria-labelledby="waiver-title">
      <article className={`doc ${status === 'signed' ? 'is-signed' : ''}`} data-reveal aria-label="The Brain-Freeze Waiver">
        <header className="doc__head"><span className="doc__logo">BRRRZ</span> Brain-Freeze Waiver</header>
        <p>By signing below, I join the BRRRZ list and agree to the following:</p>
        <ol>{CLAUSES.map((c) => <li key={c}>{c}</li>)}</ol>
        <p className="doc__sign">Signed: <span>{status === 'signed' ? v.name : '\u00a0'}</span></p>
        <span className="doc__stamp" aria-hidden="true">Signed</span>
      </article>

      <div className="waiver__band">
        <h2 id="waiver-title" className="h2">Sign the waiver.</h2>
        {status === 'signed' ? (
          <p className="waiver__done" role="status">Signed, {v.name}. First pours, new flavours and counter openings will land in your inbox.</p>
        ) : (
          <form onSubmit={submit} noValidate>
            <p className="waiver__lede">First pours, new flavours and counter openings. One email a fortnight.</p>
            <div className="waiver__fields">
              {field('name', 'Name', 'text', 'name')}
              {field('email', 'Email', 'email', 'email')}
            </div>
            <div className="check">
              <input id="w-consent" type="checkbox" checked={v.consent} onChange={(e) => setV({ ...v, consent: e.target.checked })}
                aria-invalid={errors.consent ? 'true' : undefined} aria-describedby={errors.consent ? 'w-consent-err' : undefined} />
              <label htmlFor="w-consent">I have read the waiver and accept the brain freeze.</label>
            </div>
            {errors.consent && <p className="field__err" id="w-consent-err">{errors.consent}</p>}
            {errors.form && <p className="field__err" role="alert">{errors.form}</p>}
            <button className="btn btn--ink" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Signing' : 'Sign it'}</button>
          </form>
        )}
      </div>
    </section>
  );
}
