import { describe, expect, it } from 'vitest';
import { goneResponse } from './gone-page';

describe('goneResponse', () => {
  it('returns a 410 HTML page', () => {
    const response = goneResponse('/projects/accounting');
    expect(response.status).toBe(410);
    expect(response.headers.get('content-type')).toBe('text/html; charset=utf-8');
  });

  it('serves English, noindex and a link to /en/projects by default', async () => {
    for (const path of ['/projects/accounting', '/en/projects/accounting/']) {
      const html = await goneResponse(path).text();
      expect(html).toContain('<html lang="en">');
      expect(html).toContain('<meta name="robots" content="noindex">');
      expect(html).toContain('This project is no longer available');
      expect(html).toContain('<a href="/en/projects">See our projects</a>');
    }
  });

  it('serves Ukrainian with a link to /uk/projects under /uk', async () => {
    const html = await goneResponse('/uk/projects/accounting').text();
    expect(html).toContain('<html lang="uk">');
    expect(html).toContain('Цей проєкт більше недоступний');
    expect(html).toContain('<a href="/uk/projects">Переглянути наші проєкти</a>');
    expect(html).not.toContain('This project is no longer available');
  });
});
