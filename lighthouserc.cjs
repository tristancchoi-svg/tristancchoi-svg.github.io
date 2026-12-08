// Lighthouse CI against the built site. Audits Home and one project page;
// while no project page is published, /research/ stands in.
const fs = require('node:fs');
const path = require('node:path');

const projectsDir = path.join(__dirname, 'dist', 'projects');
const firstProject = fs.existsSync(projectsDir)
  ? fs.readdirSync(projectsDir).find((d) => fs.existsSync(path.join(projectsDir, d, 'index.html')))
  : undefined;

module.exports = {
  ci: {
    collect: {
      staticDistDir: './dist',
      url: ['http://localhost/', firstProject ? `http://localhost/projects/${firstProject}/` : 'http://localhost/research/'],
      numberOfRuns: 3,
      settings: { preset: 'desktop' },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.95 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['error', { minScore: 0.95 }],
        'categories:seo': ['error', { minScore: 0.95 }],
      },
    },
    upload: { target: 'filesystem', outputDir: '.lighthouseci' },
  },
};
