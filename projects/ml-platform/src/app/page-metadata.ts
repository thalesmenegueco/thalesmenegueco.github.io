import { LAB_INDEX, MANDARIN_INDEX } from './progress/learning-index';
import { STUDY_SUBJECTS } from './studies/study-catalog';
import { LANGUAGE_TRACKS } from './languages/language-catalog';

export const SITE_URL = 'https://www.visualab.dev';

export interface ShareImage {
  path: string;
  width: number;
  height: number;
  type: string;
  alt: string;
}

export interface PageMetadata {
  title: string;
  description: string;
  image: ShareImage;
  canonicalPath?: string;
}

export const BRAND_IMAGE: ShareImage = {
  path: '/img/seo/visualab.jpg', width: 640, height: 640,
  type: 'image/jpeg', alt: 'Ícone do VisuaLab',
};

const homeDescription = 'Aprenda matemática, teoria da informação e mandarim explorando experimentos interativos, cursos de cálculo e textos com pinyin.';

function publicPage(path: string, title: string, description: string, image = BRAND_IMAGE): PageMetadata {
  return { canonicalPath: path, title, description, image };
}

/** Public catalogue only; never use imported modules or stored learning state here. */
export function publicPageMetadata(path: string): PageMetadata | undefined {
  if (path === '/') {
    return publicPage(path, 'VisuaLab — Matemática e aprendizagem interativa', homeDescription);
  }
  if (path === '/experimentos') {
    return publicPage(path, 'Experimentos interativos de matemática e ciência | VisuaLab',
      'Explore funções, ondas, informação, imagens, linguagem e complexidade por meio de experimentos interativos e perguntas que guiam a descoberta.');
  }
  if (path === '/linguas') {
    return publicPage(path, 'Mandarim: textos HSK com pinyin e tradução | VisuaLab', LANGUAGE_TRACKS[0].description);
  }

  for (const subject of STUDY_SUBJECTS) {
    const module = subject.modules.find(m => m.status === 'available' && m.route === path);
    if (module) return publicPage(path, `${module.title} | VisuaLab`, module.description);
  }

  const labMatch = /^\/experimentos\/([^/]+)\/([^/]+)$/.exec(path);
  if (labMatch) {
    const module = LAB_INDEX.find(m => m.id === labMatch[1]);
    const lesson = module?.lessons.find(l => l.id === labMatch[2]);
    if (module && lesson) {
      return publicPage(path, `${lesson.title} — Experimento interativo | VisuaLab`,
        `${lesson.question} Explore essa questão no módulo ${module.title}.`);
    }
  }

  const readingMatch = /^\/linguas\/mandarim\/([^/]+)$/.exec(path);
  if (readingMatch) {
    const reading = MANDARIN_INDEX.find(t => t.id === readingMatch[1]);
    if (reading) {
      return publicPage(path, `${reading.title} — Texto em chinês HSK ${reading.level} com pinyin | VisuaLab`,
        `${reading.teaser} Leia em mandarim (HSK ${reading.level}) com pinyin, tradução e glossário interativo.`, {
          path: `/img/mandarin/${reading.id}.webp`, width: 1280, height: 720,
          type: 'image/webp', alt: `Ilustração da leitura ${reading.title}`,
        });
    }
  }
  return undefined;
}

/** No public URL and no personal content in metadata for browser-only/unknown lessons. */
export function nonPublicMetadata(routePath: string | undefined): PageMetadata {
  const titles: Record<string, string> = {
    'linguas/mandarim/tons': 'Laboratório de tons — VisuaLab',
    'linguas/mandarim/:textId': 'Texto não encontrado — VisuaLab',
    'experimentos/:moduleId/:lessonId': 'Experimento | VisuaLab',
  };
  return {
    title: titles[routePath ?? ''] ?? 'Página não encontrada — VisuaLab',
    description: homeDescription,
    image: BRAND_IMAGE,
  };
}
