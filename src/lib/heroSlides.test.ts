import test from 'node:test';
import assert from 'node:assert/strict';
import { parseHeroSlides } from './heroSlides';

const form = (rows: [image: string, title: string, desc: string, link: string][]) => {
  const fd = new FormData();
  for (const [image, title, desc, link] of rows) {
    fd.append('slide_image', image);
    fd.append('slide_title', title);
    fd.append('slide_desc', desc);
    fd.append('slide_link', link);
  }
  return fd;
};

test('keeps every slide in order and defaults an empty link to the home page', () => {
  assert.deepEqual(parseHeroSlides(form([['/a.png', 'أ', 'نص', '/snacks'], ['/b.png', '', '', '']])), {
    slides: [
      { image: '/a.png', title: 'أ', desc: 'نص', link: '/snacks' },
      { image: '/b.png', title: '', desc: '', link: '/' },
    ],
  });
});

test('reports a slide without an image instead of dropping it', () => {
  const r = parseHeroSlides(form([['/a.png', '', '', '/'], ['', 'جديدة', '', '/']]));
  assert.ok('error' in r);
  assert.match(r.error, /الشريحة ٢/);
});

test('rejects a link that is neither a store page nor a full URL', () => {
  assert.ok('error' in parseHeroSlides(form([['/a.png', '', '', 'snacks']])));
});

test('rejects an empty form', () => {
  assert.ok('error' in parseHeroSlides(new FormData()));
});
