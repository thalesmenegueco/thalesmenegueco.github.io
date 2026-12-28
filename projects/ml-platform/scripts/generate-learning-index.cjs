// Build lightweight IDs, labels and public SEO summaries. Run from any directory.
const { buildSync } = require('esbuild');
const { writeFileSync } = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../src/app');
const entry = `
import { LESSONS } from './calculus/lesson-data';
import { APPLIED_PROBLEMS } from './calculus-practice/problem-data';
import { RC_CHARGING_PROCESS } from './calculus-process-lab/process-data';
import { FUNDAMENTOS_TEORIA_01 } from './lessons/fundamentos-teoria/fundamentos-teoria-01';
import { BUNDLED_LAB_MODULES } from './lab/lab-catalog';
import { MANDARIN_TEXT_SOURCES } from './languages/mandarin-texts';
const label = ({ id, title }) => ({ id, title });
const lesson = ({ id, title, steps }) => ({ id, title, steps: steps.map(label) });
module.exports = {
  courses: {
    'calculo-teoria': LESSONS.map(lesson),
    'calculo-aplicada': APPLIED_PROBLEMS.map(label),
    'calculo-processo': RC_CHARGING_PROCESS.stages.map(label),
    'fundamentos-teoria': [lesson({ ...FUNDAMENTOS_TEORIA_01, id: FUNDAMENTOS_TEORIA_01.lessonId })]
  },
  lab: BUNDLED_LAB_MODULES.map(m => ({ id: m.id, title: m.title, lessons: m.lessons.map(l => ({ ...label(l), question: l.question })) })),
  mandarin: MANDARIN_TEXT_SOURCES.map(t => ({ ...label(t), level: t.level, teaser: t.teaser }))
};
`;
const result = buildSync({ stdin: { contents: entry, resolveDir: root }, bundle: true,
  platform: 'node', format: 'cjs', write: false, tsconfig: path.resolve(root, '../../../../tsconfig.json') });
const generated = { exports: {} };
new Function('module', 'exports', result.outputFiles[0].text)(generated, generated.exports);
writeFileSync(path.join(root, 'progress/learning-index.json'), JSON.stringify(generated.exports, null, 2) + '\n');
