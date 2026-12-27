/** What each AI task needs and which form fields it fills. Mirrors Laravel's AiContentService. */
export const AI_TASKS = {
  course_description: { label: 'Draft description', help: 'Writes a course description from the title, level and keywords.' },
  post_summary: { label: 'Summarise article', help: 'Writes a short excerpt from the article body.' },
  seo: { label: 'Suggest SEO text', help: 'Suggests an SEO title and meta description.' },
};

/** Maps an AI result onto form values; the editor approves this before it is applied. */
export function toFormPatch(task, result) {
  if (task === 'seo') return { seo_title: result.seo_title, seo_description: result.seo_description };
  if (task === 'course_description') return { description: result };
  return { excerpt: result };
}
