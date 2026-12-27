'use client';

import { useState } from 'react';
import { adminFetch } from '@/lib/adminClient';
import { AI_TASKS, toFormPatch } from '@/lib/aiTasks';
import FormField from '@/components/ui/FormField';
import Notice from '@/components/ui/Notice';

/**
 * AI-assisted editing. Flow: generate (Next.js -> Laravel -> AI provider)
 * -> preview and edit -> explicit approval. Approval only fills the form;
 * the editor still has to save, and nothing is ever published automatically.
 */
export default function AiAssistPanel({ tasks, values, onApply }) {
  const [task, setTask] = useState(tasks[0]);
  const [keywords, setKeywords] = useState('');
  const [language, setLanguage] = useState('en');
  const [phase, setPhase] = useState('idle'); // idle | loading | ready | error
  const [draft, setDraft] = useState(null);
  const [message, setMessage] = useState('');

  async function generate() {
    if (!values.title?.trim()) {
      setPhase('error');
      setMessage('Add a title first. The AI uses it as context.');
      return;
    }
    setPhase('loading');
    setMessage('');
    const content = (task === 'post_summary' ? values.body : values.description || values.body || values.summary || values.excerpt) || undefined;

    try {
      const res = await adminFetch('ai/generate', {
        method: 'POST',
        body: {
          task,
          title: values.title,
          content: content?.slice(0, 8000),
          keywords: keywords || undefined,
          level: values.level || undefined,
          language,
        },
      });
      setDraft(res.data.result);
      setPhase('ready');
    } catch (e) {
      setPhase('error');
      setMessage(e.message);
    }
  }

  function approve() {
    onApply(toFormPatch(task, draft));
    setDraft(null);
    setPhase('idle');
    setMessage('Inserted into the form. Review it and click Save to keep it.');
  }

  function discard() {
    setDraft(null);
    setPhase('idle');
    setMessage('');
  }

  return (
    <section aria-labelledby="ai-heading" className="rounded-lg border border-horizon/40 bg-horizon-soft p-5">
      <h2 id="ai-heading" className="text-lg font-bold">Write with AI</h2>
      <p className="mt-1 text-sm text-muted">The AI only suggests text. You review and edit it, then approve it. Nothing is saved or published until you click Save.</p>

      <fieldset className="mt-4">
        <legend className="mb-2 text-sm font-semibold">What should the AI do?</legend>
        <div className="space-y-2">
          {tasks.map((key) => (
            <label key={key} className="flex items-start gap-2 text-sm">
              <input type="radio" name="ai-task" value={key} checked={task === key} onChange={() => { setTask(key); discard(); }} className="mt-1" />
              <span><span className="font-semibold">{AI_TASKS[key].label}</span><span className="block text-muted">{AI_TASKS[key].help}</span></span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <FormField label="Keywords (optional)" value={keywords} onChange={(e) => setKeywords(e.target.value)} maxLength={200} />
        <FormField as="select" label="Language" value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="en">English</option>
          <option value="ar">Arabic</option>
        </FormField>
      </div>

      <button type="button" className="btn btn-primary mt-4" onClick={generate} disabled={phase === 'loading'}>
        {phase === 'loading' ? 'Generating…' : 'Generate suggestion'}
      </button>

      <div className="mt-4 space-y-3" aria-live="polite">
        {phase === 'error' && <Notice type="error">{message}</Notice>}
        {phase === 'idle' && <Notice>{message}</Notice>}
      </div>

      {phase === 'ready' && draft !== null && (
        <div className="mt-4 space-y-4 rounded-md border border-line bg-white p-4">
          <h3 className="font-bold">Suggested text (editable)</h3>
          {typeof draft === 'string' ? (
            <FormField as="textarea" label="Suggestion" rows={8} value={draft} onChange={(e) => setDraft(e.target.value)} />
          ) : (
            <>
              <FormField label="SEO title" value={draft.seo_title} maxLength={70} onChange={(e) => setDraft({ ...draft, seo_title: e.target.value })} help={`${draft.seo_title.length} / 70`} />
              <FormField as="textarea" rows={3} label="SEO description" value={draft.seo_description} maxLength={160} onChange={(e) => setDraft({ ...draft, seo_description: e.target.value })} help={`${draft.seo_description.length} / 160`} />
            </>
          )}
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={approve}>Approve and insert</button>
            <button type="button" className="btn btn-secondary" onClick={discard}>Discard</button>
          </div>
        </div>
      )}
    </section>
  );
}
