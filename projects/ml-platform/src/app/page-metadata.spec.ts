import { publicPageMetadata } from './page-metadata';
import { routes } from './app.routes';
import { BUNDLED_LAB_MODULES } from './lab/lab-catalog';
import { MANDARIN_TEXT_SOURCES } from './languages/mandarin-texts';

describe('public page metadata', () => {
  it('covers all canonical public routes with distinct titles and descriptions', () => {
    const paths = new Set<string>([
      ...routes.flatMap(r => typeof r.data?.['canonicalPath'] === 'string' ? [r.data['canonicalPath']] : []),
      ...BUNDLED_LAB_MODULES.flatMap(m => m.lessons.map(l => `/experimentos/${m.id}/${l.id}`)),
      ...MANDARIN_TEXT_SOURCES.map(t => `/linguas/mandarim/${t.id}`),
    ]);
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const path of paths) {
      const meta = publicPageMetadata(path);
      expect(meta).withContext(path).toBeDefined();
      if (!meta) continue;
      expect(meta.canonicalPath).toBe(path);
      expect(meta.title).toContain('VisuaLab');
      expect(meta.description.trim().length).toBeGreaterThan(0);
      expect(titles.has(meta.title)).withContext(path).toBeFalse();
      expect(descriptions.has(meta.description)).withContext(path).toBeFalse();
      titles.add(meta.title);
      descriptions.add(meta.description);
      expect(meta.image.path.startsWith('/img/')).toBeTrue();
    }
    expect(titles.size).toBe(paths.size);
  });

  it('does not promote unknown lessons, unpublished courses or local modules to public pages', () => {
    for (const path of ['/linguas/mandarim/local', '/experimentos/local/privado', '/fundamentos/aplicada', '/nope']) {
      expect(publicPageMetadata(path)).toBeUndefined();
    }
  });
});
