// Keeps old addresses working after a page is renamed: writes a small redirect
// page for each entry once the site is built. (Redirect files under static/
// would make Docusaurus treat links to /<version> as file downloads.)
const fs = require('fs');
const path = require('path');

const MOVED = [
  {from: '/cloud-security/prowler-integration', to: '/cloud-security/benchmark-checks'},
  {from: '/1.4.0/cloud-security/prowler-integration', to: '/1.4.0/cloud-security/benchmark-checks'},
  {from: '/1.5.0-beta.11/cloud-security/prowler-integration', to: '/1.5.0-beta.11/cloud-security/benchmark-checks'},
  {from: '/1.4.1-beta.8/cloud-security/prowler-integration', to: '/1.4.1-beta.8/cloud-security/benchmark-checks'},
];

module.exports = function movedPagesPlugin() {
  return {
    name: 'moved-pages',
    async postBuild({outDir, siteConfig}) {
      for (const {from, to} of MOVED) {
        const target = path.join(outDir, to, 'index.html');
        if (!fs.existsSync(target) && !fs.existsSync(path.join(outDir, `${to}.html`))) {
          throw new Error(`moved-pages: ${to} does not exist`);
        }
        const dir = path.join(outDir, from);
        fs.mkdirSync(dir, {recursive: true});
        fs.writeFileSync(
          path.join(dir, 'index.html'),
          `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Page moved | ${siteConfig.title}</title>
  <meta http-equiv="refresh" content="0; url=${to}">
  <link rel="canonical" href="${siteConfig.url}${to}">
  <meta name="robots" content="noindex">
</head>
<body><p>This page moved to <a href="${to}">${to}</a>.</p></body>
</html>
`,
        );
      }
    },
  };
};
