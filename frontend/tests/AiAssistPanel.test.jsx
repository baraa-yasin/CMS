import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import AiAssistPanel from '@/components/admin/AiAssistPanel';

const ok = (data) => ({ status: 200, ok: true, json: async () => ({ data }) });
const mockFetch = (res) => vi.spyOn(global, 'fetch').mockResolvedValue(res);

describe('AiAssistPanel approval workflow', () => {
  it('requires a title before calling the AI', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(global, 'fetch');
    render(<AiAssistPanel tasks={['course_description']} values={{ title: '' }} onApply={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: /generate suggestion/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/add a title first/i);
    expect(spy).not.toHaveBeenCalled();
  });

  it('sends the request to the Laravel-backed proxy, not to an AI provider', async () => {
    const user = userEvent.setup();
    const spy = mockFetch(ok({ task: 'course_description', result: 'Draft', requires_approval: true }));
    render(<AiAssistPanel tasks={['course_description']} values={{ title: 'Intro to Laravel', level: 'beginner' }} onApply={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: /generate suggestion/i }));

    await screen.findByText(/suggested text/i);
    expect(spy.mock.calls[0][0]).toBe('/api/admin/ai/generate');
    expect(JSON.parse(spy.mock.calls[0][1].body)).toMatchObject({ task: 'course_description', title: 'Intro to Laravel', level: 'beginner' });
  });

  it('does NOT touch the form until the editor approves; the draft is editable', async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    mockFetch(ok({ task: 'course_description', result: 'AI wrote this.', requires_approval: true }));
    render(<AiAssistPanel tasks={['course_description']} values={{ title: 'T' }} onApply={onApply} />);
    await user.click(screen.getByRole('button', { name: /generate suggestion/i }));

    const box = await screen.findByLabelText(/^suggestion/i);
    expect(onApply).not.toHaveBeenCalled(); // generated, but nothing inserted yet

    await user.clear(box);
    await user.type(box, 'Edited by the editor.');
    await user.click(screen.getByRole('button', { name: /approve and insert/i }));

    expect(onApply).toHaveBeenCalledExactlyOnceWith({ description: 'Edited by the editor.' });
    expect(screen.getByRole('status')).toHaveTextContent(/click save/i);
  });

  it('discarding applies nothing', async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    mockFetch(ok({ task: 'post_summary', result: 'Summary', requires_approval: true }));
    render(<AiAssistPanel tasks={['post_summary']} values={{ title: 'T', body: 'Body' }} onApply={onApply} />);
    await user.click(screen.getByRole('button', { name: /generate suggestion/i }));
    await user.click(await screen.findByRole('button', { name: /discard/i }));

    expect(onApply).not.toHaveBeenCalled();
    expect(screen.queryByLabelText(/^suggestion/i)).not.toBeInTheDocument();
  });

  it('fills both SEO fields from a structured result', async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    mockFetch(ok({ task: 'seo', result: { seo_title: 'Learn Laravel', seo_description: 'Build APIs.' }, requires_approval: true }));
    render(<AiAssistPanel tasks={['seo']} values={{ title: 'T' }} onApply={onApply} />);
    await user.click(screen.getByRole('button', { name: /generate suggestion/i }));
    await user.click(await screen.findByRole('button', { name: /approve and insert/i }));

    expect(onApply).toHaveBeenCalledWith({ seo_title: 'Learn Laravel', seo_description: 'Build APIs.' });
  });

  it('shows a safe error when Laravel reports the provider is down', async () => {
    const user = userEvent.setup();
    mockFetch({ status: 502, ok: false, json: async () => ({ message: 'The AI service is currently unavailable.' }) });
    render(<AiAssistPanel tasks={['course_description']} values={{ title: 'T' }} onApply={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: /generate suggestion/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/currently unavailable/i);
  });
});
