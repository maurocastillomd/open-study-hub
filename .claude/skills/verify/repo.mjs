// What /verify runs in this repo. The runner is verify.mjs.
const setUp = ({ page, url }) => page.addInitScript(async () => {
  if (location.protocol !== 'http:' || localStorage.length || sessionStorage.verifySetup) return;
  sessionStorage.verifySetup = '1';
  addEventListener('DOMContentLoaded', () => {
    const watch = setInterval(() => {
      const form = document.getElementById('setup-form'); if (!form) return;
      clearInterval(watch);
      for (const box of form.querySelectorAll('input')) {
        if (box.type === 'date') box.value = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
        else if ((box.type === 'text' || !box.type) && !box.value) box.value = 'Test';
      }
      const back = location.hash; form.requestSubmit(); location.hash = back;
    }, 20);
  });
});
export default {
  setup: [],
  checks: [
    { name: 'tests', run: 'npm test' },
    { name: 'every script parses', run: 'for f in js/*.js content/*.js; do node --check "$f" || exit 1; done' },
  ],
  app: {
    run: 'python3 -m http.server {port} --bind 127.0.0.1',
    pages: ['/#today', '/#learn', '/#practice', '/#practice/cards', '/#diagnostic', '/#sources', '/#progress', '/#bookmarks', '/#search/load', '/#setup'],
    prepare: setUp,
    attempts: {
      'a first visit shows the setup questions': async ({ page, context, url }) => {
        const fresh = await (await context.browser().newContext({ viewport: { width: 390, height: 844 } })).newPage();
        await fresh.goto(url); const ok = await fresh.locator('#setup-form').waitFor({ timeout: 5000 }).then(() => true, () => false);
        await fresh.context().close();
        return ok ? '' : 'a new visitor does not see the setup form';
      },
      'a second tab does not undo progress made in the first': async ({ page, context, url, go }) => {
        await go('/#learn');
        const other = await context.newPage(); other.on('dialog', d => d.accept().catch(() => {}));
        await other.goto(`${url}/#learn`); await other.locator('.lesson-link').first().waitFor();
        await page.bringToFront();
        await page.locator('.lesson-link').first().click(); await page.locator('[data-action="lesson-done"]').click();
        await page.waitForTimeout(300);
        await other.locator('[data-action="toggle-theme"]').click(); await other.waitForTimeout(200);
        const done = await other.evaluate(() => Object.keys(JSON.parse(localStorage['studyhub.v1']).progress.lessonsDone).length);
        await other.close();
        return done ? '' : 'the lesson marked done in one tab was erased by the other';
      },
      'a broken search address still opens': async ({ go, page, errors }) => {
        await go('/#search/%E0%A4%A'); await page.waitForTimeout(200);
        return await page.locator('#main').count() ? errors() : 'the page is blank';
      },
      'a backup holding code is cleaned before it is shown': async ({ page, go, errors }) => {
        await go('/#progress');
        page.removeAllListeners('dialog'); page.on('dialog', d => d.accept().catch(() => {}));
        const state = { profile: { name: '<img src=x onerror="window.__ran=1">', exam: '<script>window.__ran=1</script>' }, pack: { title: '<img src=x onerror="window.__ran=1">', domains: [], lessons: [], questions: [], flashcards: [] } };
        await page.locator('#import-input').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'open-study-hub', state })) });
        await page.waitForTimeout(500);
        return await page.evaluate(() => window.__ran) ? 'code inside a backup ran' : errors();
      },
    },
  },
};
