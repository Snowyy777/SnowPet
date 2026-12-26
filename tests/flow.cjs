'use strict';
process.env.PLAYWRIGHT_BROWSERS_PATH ||= '0';
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

async function run() {
  const browser = await chromium.connectOverCDP(process.env.CDP_URL || 'http://127.0.0.1:9224');
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  try {
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (e) => {
      if (e.type() === 'error') errors.push(e.text());
    });
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const click = (selector) => page.locator(selector).first().click();
    const count = (selector) => page.locator(selector).count();
    const text = (selector) => page.textContent(selector);
    await page.goto(process.env.BASE_URL || 'http://127.0.0.1:8765/SnowPet/');
    await click('#toggle');
    await click('nav a[href="#produtos"]');
    assert.equal(await count('.product'), 8);
    await click('[data-filter="Cães"]');
    assert.equal(await count('.product'), 4);
    assert.doesNotMatch(await text('#catalog'), /Gatos/);
    await click('[data-add="osso"]');
    await click('[data-more="osso"]');
    assert.match(await text('.total'), /49,80/);
    await click('[data-close]');
    await click('[data-filter="Gatos"]');
    assert.equal(await count('.product'), 4);
    assert.doesNotMatch(await text('#catalog'), /Cães/);
    await click('[data-add="novelo"]');
    assert.match(await text('.total'), /66,70/);
    await click('[data-less="novelo"]');
    await click('[data-less="osso"]');
    assert.match(await text('.total'), /24,90/);
    await click('#buy');
    assert.equal(await text('#count'), '0');
    await page.keyboard.press('Escape');
    await click('#cart');
    assert.match(await text('#content'), /vazio/);
    await click('#close');
    await click('.ctas button');
    await page.selectOption('#service', '2');
    await click('[data-size="2"]');
    assert.match(await text('#quote'), /120 min.*125,00/);
    await click('#calendar');
    await click('#next');
    const valid = await page
      .locator('[data-date]:enabled')
      .evaluateAll((items) => items.every((b) => new Date(+b.dataset.date).getDay() !== 0));
    assert.equal(valid, true);
    assert.ok((await count('[data-date]:enabled')) > 0);
    await click('[data-date]:enabled');
    assert.equal(await count('[data-time="17:00"]'), 0);
    await click('[data-time]');
    assert.match(await text('#content'), /Banho e tosa completa.*Grande.*120 min.*125,00/s);
    await click('#change');
    await click('#edit');
    await click('[data-size="0"]');
    await click('#calendar');
    await click('[data-time]');
    await click('#confirm');
    assert.match(await text('#content'), /Nenhum horário foi reservado/);
    await click('[data-close]');
    await page.setViewportSize({ width: 1280, height: 800 });
    await click('[data-book="1"]');
    assert.equal(await page.inputValue('#service'), '1');
    await page.keyboard.press('Escape');
    assert.equal(await count('dialog[open]'), 0);
    assert.deepEqual(errors, []);
    console.log('OK — Navegação, categorias, carrinho, serviços, calendário, revisão e confirmação.');
  } finally {
    await page.close();
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
