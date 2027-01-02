import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';

/**
 * Termos vetados pela marca. A busca é sem diferenciar maiúsculas e cobre
 * src/, public/ e, depois do build, dist/. As formas flexionadas e o hífen
 * entram porque são o mesmo termo (white-sand, weiße Sandbank, 白砂).
 */
const TERMOS = [
  'pé na areia',
  'pés na areia',
  'pôr do sol',
  'pôr-do-sol',
  'areia branca',
  'caribe',
  'perto de',
  'caribbean',
  'sunset',
  'white sand',
  'white-sand',
  'toes in the sand',
  'feet in the sand',
  'atardecer',
  'puesta de sol',
  'arena blanca',
  'pies en la arena',
  'karibik',
  'sonnenuntergang',
  'weißer sand',
  'weisse sand',
  'weisser sand',
  'weiße sand',
  'weißen sand',
  'weißem sand',
  'füße im sand',
  'füßen im sand',
  'カリブ',
  '夕日',
  '夕焼け',
  '白い砂',
  '白砂',
];

const TEXTO = /\.(astro|ts|tsx|js|mjs|json|txt|html|md|xml|css)$/i;

function arquivos(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const nome of readdirSync(dir)) {
    const caminho = join(dir, nome);
    const st = statSync(caminho);
    if (st.isDirectory()) arquivos(caminho, acc);
    else if (TEXTO.test(nome)) acc.push(caminho);
  }
  return acc;
}

function ocorrencias(raiz) {
  const achados = [];
  for (const arquivo of arquivos(raiz)) {
    const texto = readFileSync(arquivo, 'utf8').toLowerCase();
    for (const termo of TERMOS) {
      if (texto.includes(termo.toLowerCase())) {
        achados.push(`${relative(process.cwd(), arquivo)}: ${termo}`);
      }
    }
  }
  return achados;
}

test('src/ e public/ não trazem termo vetado pela marca', () => {
  const achados = [...ocorrencias('src'), ...ocorrencias('public')];
  assert.deepEqual(achados, []);
});

test('dist/, quando existe, não traz termo vetado pela marca', () => {
  if (!existsSync('dist')) return;
  assert.deepEqual(ocorrencias('dist'), []);
});

test('llms.txt restringe cancelamento publicado aos pacotes e deixa a data comum no WhatsApp', () => {
  const texto = readFileSync('public/llms.txt', 'utf8');
  assert.match(texto, /apply only to the packages that cite them: Réveillon 2026\/27/);
  assert.match(texto, /Post-New Year Detox \(1 to 10 January 2027\)/);
  assert.match(texto, /no general cancellation policy published for ordinary dates/);
  assert.match(texto, /quote on the site is a reference/);
  assert.match(texto, /closed only on WhatsApp \(\+55 11 96851-8330\)/);
  assert.match(texto, /cancellation conditions are informed and confirmed on WhatsApp before any payment/);
});
