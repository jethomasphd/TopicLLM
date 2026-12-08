import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, access} from 'node:fs/promises';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const pages = ['docs/index.html', 'docs/tutorial/index.html', 'docs/use/index.html', 'docs/research/index.html', 'docs/paper/index.html', 'docs/privacy/index.html', 'docs/studies/1/index.html', 'docs/studies/2/index.html'];
const pct = x => `${Math.round(x * 100)}%`;

test('the tutorial, paper and README carry the same headline numbers', async () => {
  const data = JSON.parse(await read('docs/data/trump/campaign/human_sample_prevalence.json'));
  const head = data.headline;
  const expected = [
    pct(head.fits_a_campaign_theme.share),                                   // 84%
    `${Math.round(head.fits_a_campaign_theme.wilson_95[0] * 100)}–${Math.round(head.fits_a_campaign_theme.wilson_95[1] * 100)}%`, // 79–88%
    pct(data.classifier_agreement),                                         // 70%
    pct(data.human_coder_agreement),                                        // 68%
  ];
  for (const file of ['docs/tutorial/index.html', 'docs/paper/index.html', 'README.md']) {
    const text = await read(file);
    for (const value of expected) assert.ok(text.includes(value), `${file} should state ${value}`);
  }
  assert.equal(pct(head.human_residual_share), '16%');
  assert.equal(pct(head.classifier_residual_share), '40%');
});

test('classifier shares are always labelled as an unvalidated teaching demonstration', async () => {
  for (const file of ['docs/tutorial/index.html', 'docs/paper/index.html']) {
    const text = await read(file);
    assert.match(text, /teaching demonstration · model-assigned shares/, file);
    assert.doesNotMatch(text, /validated prevalence estimates? of/i, file);
  }
  const protocol = JSON.parse(await read('docs/protocol.json'));
  assert.equal(protocol.tutorial_finding.classifier.validated, false);
  assert.equal(protocol.tutorial_finding.classifier.gate_passed, false);
});

test('a researcher can start a study with their agent before entering the hospital example', async () => {
  const home = await read('docs/index.html');
  const heading = home.indexOf('<h1');
  const vignette = home.indexOf('data-vignette');
  assert.ok(heading >= 0 && vignette > heading, 'the introduction precedes the example');
  const intro = home.slice(heading, vignette);
  const action = intro.match(/<a\b[^>]*\bhref="\.\/use\/"[^>]*>([\s\S]*?)<\/a>/);
  assert.ok(action, 'the introduction links directly to the study setup guide');
  assert.match(action[1].replace(/<[^>]*>/g, ''), /Start a study with your agent/i);
});

test('the homepage connects the example and shared diagram to the tutorial, setup, method and original evidence', async () => {
  const home = await read('docs/index.html');
  for (const destination of ['https://github.com/jethomasphd/TopicLLM/fork', './use/', './paper/', './tutorial/', './research/', './privacy/']) {
    assert.ok(home.includes(`href="${destination}"`), destination);
  }
  const readme = await read('README.md');
  for (const [html, figures] of [[home, './assets/figures/'], [readme, 'docs/assets/figures/']]) {
    const workflow = [...html.matchAll(/<picture\b[^>]*>([\s\S]*?)<\/picture>/g)]
      .find(([, picture]) => picture.includes(`src="${figures}pipeline.svg"`));
    assert.ok(workflow, 'the shared workflow illustration is present');
    assert.ok(workflow[1].includes(`srcset="${figures}pipeline-narrow.svg"`), 'a narrow version is available');
  }
  const diagram = home.indexOf('pipeline.svg');
  const setup = home.indexOf('id="start"');
  const method = home.indexOf('id="method-heading"');
  const evidence = home.indexOf('id="evidence-heading"');
  assert.ok(home.indexOf('data-vignette') < diagram && diagram < setup && setup < method && method < evidence, 'the example, diagram, setup, methodology and dissertation evidence appear in reading order');
  assert.match(home.slice(diagram, setup), /<a\b[^>]*\bhref="\.\/tutorial\/"/, 'the diagram leads to the full tutorial');
  const setupSection = home.slice(setup, home.indexOf('</section>', setup));
  for (const destination of ['https://github.com/jethomasphd/TopicLLM/blob/main/AGENTS.md', './protocol.json']) {
    assert.ok(setupSection.includes(`href="${destination}"`), `setup links to ${destination}`);
  }
  const instruction = setupSection.match(/id="instruction"[^>]*>([^<]+)</)?.[1] || '';
  for (const input of ['private/responses.csv', 'AGENTS.md', 'REPRODUCE.md']) {
    assert.ok(instruction.includes(input), `the copied instruction identifies ${input}`);
  }
  assert.match(home.slice(method, evidence), /<a\b[^>]*\bhref="\.\/paper\/"/, 'the methodology points to the software paper');
  assert.ok(evidence < home.indexOf('id="theme"'), 'the study chart appears with the original evidence');
  const table3 = Object.fromEntries([...home.matchAll(/<option value="([^"]+)" data-shares="([^"]+)"/g)].map(([,theme,shares]) => [theme,shares]));
  assert.deepEqual(table3, {
    delivery:'9.1,17.4,11.9', restaurants:'1.9,5.5,1.7', promotions:'6.6,16.5,10.6',
    sports:'8.2,11.4,8.9', gaming:'1.1,2.0,1.6',
  });
  assert.match(home, /<a href="[^"]*Paper1[^"]*\.pdf(?:#page=13)?">Study 1, Table 3<\/a>/);
});

test('the hospital example applies both human-defined rules to the same original reviews', async () => {
  const home = await read('docs/index.html');
  const board = home.match(/<ul class="vin-board"[^>]*>([\s\S]*?)<\/ul>/)[1];
  const reviews = [...board.matchAll(/<li data-review="([^"]+)">([\s\S]*?)<\/li>/g)];
  const decisions = reviews.map(([, id, card]) => {
    const quote = card.match(/<q>([\s\S]*?)<\/q>/)[1].replace(/<[^>]+>/g, '');
    const decisionsByRule = Object.fromEntries(
      [...card.matchAll(/class="vin-reason" data-rule="([^"]+)"><b>([^<]+)<\/b>/g)]
        .map(([, rule, decision]) => [rule, decision])
    );
    return [id, quote, decisionsByRule];
  });
  assert.deepEqual(decisions, [
    ['a', 'I waited two hours. Nobody could tell me when I’d be seen.', {wait:'Counts.', entrance:'Outside the theme.'}],
    ['b', 'I followed the signs and ended up at the staff entrance.', {wait:'Outside the theme.', entrance:'Counts.'}],
    ['c', 'We waited two hours, but our nurse kept us posted. That helped.', {wait:'Outside the theme.', entrance:'Outside the theme.'}],
    ['d', 'My appointment started an hour late.', {wait:'Outside the theme.', entrance:'Outside the theme.'}],
  ]);
  assert.match(home, /1 of these 4 reviews/);
});

test('interior pages share one navigation, and no page gates or pops up on arrival', async () => {
  for (const file of pages) {
    const html = await read(file);
    assert.doesNotMatch(html, /welcome\.js|research companion|data-welcome/i, file);
    if (file === 'docs/index.html') continue;
    const nav = html.match(/<nav id="site-nav"[^>]*>(.*?)<\/nav>/s);
    assert.ok(nav, `${file} has the shared navigation`);
    assert.deepEqual([...nav[1].matchAll(/>([^<]+)<\/a>/g)].map(m => m[1]), ['Tutorial', 'Use it', 'Research', 'Paper'], file);
  }
  assert.doesNotMatch(await read('docs/research/index.html'), /data-ask/, 'the research page stays quiet: no guide');
});

test('the software paper stays on the method and the tutorial', async () => {
  const html = await read('docs/paper/index.html');
  const article = html.match(/<article>(.*)<\/article>/s)[1].replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(article, /alcohol|covid/i);
  assert.match(article, /not been independently validated/);
  assert.match(html, /id="limits"/);
});

test('every figure the pages use exists, with a phone-width version where offered', async () => {
  for (const file of pages.concat('README.md')) {
    const html = await read(file);
    for (const [, src] of html.matchAll(/(?:src|srcset)="([^"]*figures\/[^"]+\.svg)"/g)) {
      const path = file === 'README.md' ? src : new URL(src, new URL(`../${file}`, import.meta.url)).pathname.split('/TopicLLM/')[1] || src;
      await access(new URL(src, new URL(`../${file}`, import.meta.url)));
      assert.ok(path);
    }
  }
});
