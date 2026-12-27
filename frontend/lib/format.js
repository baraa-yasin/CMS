export const formatPrice = (price) => (Number(price) === 0 ? 'Free' : `$${Number(price).toFixed(0)}`);

export const formatDate = (iso) =>
  iso ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(new Date(iso)) : '';

export const LEVELS = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
