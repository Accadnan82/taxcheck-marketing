// Run node build.mjs && node tests/academy.mjs. No network or third-party dependencies.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { ROUTES, SOCIAL, href } from '../lib/layout.mjs';

const read = path => readFileSync(path, 'utf8');
const lessons = JSON.parse(read('content/academy.json'));
assert.equal(new Set(lessons.map(l => l.id)).size, 20);
const script = read('public/site.js').split('// Academy.')[1].split('\n').slice(1).join('\n').split('// ---------- header')[0];
const siteMap = read('dist/sitemap.xml');
for (const lang of ['en', 'ar']) {
  const page = route => read('dist' + href(lang, route) + '/index.html');
  for (const route of ROUTES) {
    const html = page(route);
    assert.ok(html.includes('href="' + href(lang, 'academy') + '"'), route);
    for (const url of Object.values(SOCIAL)) assert.ok(html.includes('href="' + url + '"'), route);
  }
  const html = page('academy');
  assert.ok(siteMap.includes('https://taxcheck.ae' + href(lang, 'academy') + '</loc>'));
  assert.equal(html.match(/<video /g).length, 1);
  assert.equal(html.match(/data-lesson=/g).length, 20);
  assert.ok(!html.includes('undefined'));
  const list = {clientHeight: 350, scrollTop:0, getBoundingClientRect: () => ({ top: 0 })};
  const rows = lessons.map(({id, [lang]: {title, steps}}) => {
    const code = lang.toUpperCase();
    const file = '/lessons/' + code + '/TaxCheck-' + id + '-' + code + '.mp4';
    assert.ok(html.includes('href="' + file + '" data-lesson="' + id + '"'));
    assert.equal(readFileSync('dist' + file).toString('ascii', 4, 8), 'ftyp');
    assert.equal(steps.length, 4);
    return {dataset:{lesson:id}, textContent:title, children:[{textContent:id.slice(0,2)}, {textContent:title}],
      nextElementSibling:{content:{textContent:steps.join(' '), cloneNode:()=>steps}},
      getAttribute:()=>file, setAttribute(){}, removeAttribute(){}, parentElement:{parentElement:list},
      getBoundingClientRect:()=>({top:0})};
  });
  const video = {pause(){}, getAttribute(){return this.src;}};
  const heading = {focus(){}};
  const toggle = {href:'https://example.org' + href(lang === 'ar' ? 'en' : 'ar', 'academy')};
  const nodes = {'[data-academy]':{},video,'#ac-title':heading,'[data-prev]':{},'[data-next]':{},
    'input[type=search]':{},'[data-number]':{},'#ac-steps':{replaceChildren(){}},'#lesson':{scrollIntoView(){}},
    '[role=status]':{},'.ac-actions':{},'[data-ac-sample]':{}};
  runInNewContext(script, {
    $: key=>nodes[key], $$: key=>key==='[data-lesson]' ? rows : [toggle],
    on:(el,key,fn)=>{el[key]=fn;}, intent(){}, URLSearchParams,URL,
    location:new URL('https://example.org/academy?lesson=02-Add-period'), history:{replaceState(){}}
  });
  assert.equal(heading.textContent, lessons[1][lang].title);
  nodes['[data-prev]'].click();
  assert.ok(nodes['[data-prev]'].disabled);
  nodes['[data-next]'].click();
  assert.ok(video.src.includes('02-Add-period'));
  rows.at(-1).click({preventDefault(){}});
  assert.ok(toggle.href.endsWith('?lesson=20-Portfolio'));
  assert.ok(nodes['[data-next]'].disabled);
  const input = nodes['input[type=search]'];
  input.value = 'no_match_xyz';
  input.input();
  assert.ok(!nodes['[role=status]'].hidden);
  input.value = lang === 'ar' ? 'اضافة عميل' : 'ADD A CLIENT';
  input.input();
  assert.ok(!rows[0].parentElement.hidden && rows[1].parentElement.hidden);
}
console.log('PASS: navigation, company links, sitemap, 40 MP4s, selection, language switching and search');
