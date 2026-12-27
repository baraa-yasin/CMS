import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ContactForm from '@/components/site/ContactForm';

const reply = (status, body) => vi.spyOn(global, 'fetch').mockResolvedValue({ status, ok: status < 400, json: async () => body });

async function fillValid(user) {
  await user.type(screen.getByLabelText(/full name/i), 'Lina Haddad');
  await user.type(screen.getByLabelText(/^email/i), 'lina@example.test');
  await user.type(screen.getByLabelText(/^message/i), 'When does the next cohort start?');
}

describe('ContactForm', () => {
  it('labels every field and marks required ones', () => {
    render(<ContactForm />);
    expect(screen.getByLabelText(/full name/i)).toBeRequired();
    expect(screen.getByLabelText(/^email/i)).toBeRequired();
    expect(screen.getByLabelText(/^message/i)).toBeRequired();
  });

  it('shows a success message and clears the form after a 201', async () => {
    const user = userEvent.setup();
    const spy = reply(201, { message: 'Thank you. We will get back to you soon.' });
    render(<ContactForm courseId={7} />);
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(await screen.findByText(/thank you/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/full name/i)).toHaveValue('');
    expect(JSON.parse(spy.mock.calls[0][1].body)).toMatchObject({ course_id: 7, name: 'Lina Haddad' });
  });

  it('maps Laravel validation errors onto the fields', async () => {
    const user = userEvent.setup();
    reply(422, { message: 'invalid', errors: { email: ['The email field must be a valid email address.'] } });
    render(<ContactForm />);
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: /send message/i }));

    const email = await screen.findByLabelText(/^email/i);
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText(/must be a valid email/i)).toBeInTheDocument();
  });

  it('explains rate limiting and keeps the typed values', async () => {
    const user = userEvent.setup();
    reply(429, {});
    render(<ContactForm />);
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(await screen.findByText(/wait a minute/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/full name/i)).toHaveValue('Lina Haddad');
  });

  it('handles a network failure', async () => {
    const user = userEvent.setup();
    vi.spyOn(global, 'fetch').mockRejectedValue(new Error('offline'));
    render(<ContactForm />);
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(await screen.findByText(/could not reach the server/i)).toBeInTheDocument();
  });
});
