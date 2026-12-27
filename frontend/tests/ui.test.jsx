import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import FormField, { firstError } from '@/components/ui/FormField';
import Pagination from '@/components/ui/Pagination';
import { emptyValues, toPayload, RESOURCES } from '@/lib/adminResources';
import { toFormPatch } from '@/lib/aiTasks';

describe('FormField accessibility', () => {
  it('binds label, help and error text to the control', () => {
    render(<FormField label="Email" help="We never share it." error="Required." />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input.getAttribute('aria-describedby').split(' ')).toHaveLength(2);
    expect(screen.getByRole('alert')).toHaveTextContent('Required.');
  });

  it('reads the first Laravel error', () => {
    expect(firstError({ title: ['Too long', 'Other'] }, 'title')).toBe('Too long');
    expect(firstError({}, 'title')).toBeUndefined();
  });
});

describe('Pagination', () => {
  it('renders nothing for a single page', () => {
    const { container } = render(<Pagination meta={{ current_page: 1, last_page: 1 }} basePath="/courses" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('marks the current page, links prev/next and keeps filters', () => {
    render(<Pagination meta={{ current_page: 2, last_page: 4 }} basePath="/courses" query={{ q: 'web', level: '' }} />);
    expect(screen.getByRole('link', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute('href', '/courses?q=web&page=3');
    expect(screen.getByRole('link', { name: 'Previous' })).toHaveAttribute('href', '/courses?q=web');
  });
});

describe('admin payload helpers', () => {
  it('starts new publishable content as a draft', () => {
    for (const resource of [RESOURCES.courses, RESOURCES.posts, RESOURCES.pages]) {
      expect(emptyValues(resource).status).toBe('draft');
      expect(toPayload(resource, emptyValues(resource)).status).toBe('draft');
    }
  });
  it('converts empty strings to null and numbers to numbers', () => {
    const values = { ...emptyValues(RESOURCES.courses), title: 'X', price: '120', duration_hours: '', category_id: '' };
    const payload = toPayload(RESOURCES.courses, values);
    expect(payload).toMatchObject({ title: 'X', price: 120, duration_hours: null, category_id: null, is_featured: false });
  });

  it('omits an empty password so the existing one is kept', () => {
    const payload = toPayload(RESOURCES.users, { ...emptyValues(RESOURCES.users), name: 'A', email: 'a@a.test', password: '' });
    expect(payload).not.toHaveProperty('password');
  });

  it('maps AI results to the right form fields', () => {
    expect(toFormPatch('course_description', 'D')).toEqual({ description: 'D' });
    expect(toFormPatch('post_summary', 'S')).toEqual({ excerpt: 'S' });
    expect(toFormPatch('seo', { seo_title: 'T', seo_description: 'D' })).toEqual({ seo_title: 'T', seo_description: 'D' });
  });
});
