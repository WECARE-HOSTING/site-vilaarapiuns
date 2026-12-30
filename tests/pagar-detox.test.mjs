import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const arquivo = 'dist/pt/lp/pagar-detox/index.html';

test('pagar-detox: checkout da tabela, noindex, sem promo e sem Pix', { skip: !existsSync(arquivo) }, () => {
  const html = readFileSync(arquivo, 'utf8');

  for (const proibido of ['Vagas limitadas', 'areia branca', 'Todas as refeições', 'sem juros', 'carlospecucci', 'Código promocional', 'data-promo="1"', 'data-pix', 'data-codigo']) {
    assert.equal(html.includes(proibido), false, `não deveria conter ${JSON.stringify(proibido)}`);
  }

  assert.ok(html.includes('name="robots" content="noindex, follow"'));
  assert.ok(html.includes('data-tag="wecarehosting"'));
  assert.ok(html.includes('data-preco="1440"'));
  assert.ok(html.includes('data-preco="960"'));
  assert.ok(html.includes('data-preco="800"'));
  assert.equal(html.includes('850'), false);
  assert.ok(html.includes('Café da manhã, almoço e jantar incluídos.'));
  assert.equal(html.includes('Yoga e meditação guiadas'), false);
  assert.ok(html.includes('Não é tratamento nem programa de saúde.'));
  assert.ok(html.includes('Voo, transporte até a Villa e passeios não estão incluídos.'));
  assert.ok(html.includes('Cartão de crédito em até 12x, pela InfinitePay.'));
  assert.ok(html.includes('O pagamento é integral, no cartão. Sinal só para grupos grandes, pelo WhatsApp +55 11 96851-8330.'));
  assert.ok(html.includes('reembolso de 100% até 30 dias antes do check-in'));
  assert.ok(html.includes('De 29 a 15 dias antes, reembolso de 50%'));
  assert.ok(html.includes('ou no-show, sem reembolso'));
  assert.ok(html.includes('Pagar total'));
  assert.equal(html.includes('>Pix<'), false);
  assert.ok(html.includes('1 a 10/1/2027'));
  assert.ok(html.includes('min="2027-01-01"'));
  assert.ok(html.includes('max="2027-01-10"'));
  assert.ok(html.includes(encodeURIComponent('Oi! Tenho uma dúvida sobre o Retiro Detox de 1 a 10/1/2027.')));
  assert.ok(html.includes('https://wa.me/5511968518330?text='));
  assert.ok(html.includes('Tirar dúvidas'));
  assert.equal(html.includes('Condição por grupo, consulte no WhatsApp'), false);
  assert.equal(html.includes('"@type":"Offer"'), false);
  assert.equal(html.includes('priceRange'), false);
});

const lp = 'dist/pt/lp/detox-pos-reveillon/index.html';

test('lp detox: Reservar abre o checkout e a LP não publica a tabela', { skip: !existsSync(lp) }, () => {
  const html = readFileSync(lp, 'utf8');

  for (const proibido of ['R$', 'pay.infinitepay.io', 'Vagas limitadas', 'areia branca', 'Todas as refeições', 'mín. 2 noites', 'pôr do sol', 'wecarehosting', 'carlospecucci']) {
    assert.equal(html.includes(proibido), false, `não deveria conter ${JSON.stringify(proibido)}`);
  }

  assert.equal(html.includes('Condição por grupo, consulte no WhatsApp'), false);
  assert.ok(html.includes('href="/pt/lp/pagar-detox/#reservar"'));
  assert.ok(html.includes('Café da manhã, almoço e jantar incluídos'));
  assert.ok(html.includes('Banho de rio, SUP e fim de tarde à beira do rio.'));
  assert.ok(html.includes('Tirar dúvidas'));
  assert.ok(html.includes(encodeURIComponent('Oi! Tenho uma dúvida sobre o Retiro Detox de 1 a 10/1/2027.')));
  assert.equal(html.includes('"@type":"Offer"'), false);
  assert.equal(html.includes('priceRange'), false);
});

const pagina = 'dist/pt/detox-pos-ano-novo/index.html';

test('página PT: Reservar abre o checkout, Tirar dúvidas abre o WhatsApp, FAQ sem número', { skip: !existsSync(pagina) }, () => {
  const html = readFileSync(pagina, 'utf8');
  assert.ok(html.includes('href="/pt/lp/pagar-detox/#reservar"'));
  assert.ok(html.includes('>Reservar</a>'));
  assert.ok(html.includes('>Tirar dúvidas</a>'));
  assert.ok(html.includes('https://wa.me/5511968518330?text='));
  assert.ok(html.includes(encodeURIComponent('Oi! Tenho uma dúvida sobre o Retiro Detox de 1 a 10/1/2027.')));
  assert.ok(html.includes('R$'));
  assert.ok(html.includes('1.440'));
  assert.ok(html.includes('Por pessoa, por noite'));
  assert.ok(html.includes('O pagamento é integral, no cartão. Sinal só para grupos grandes, pelo WhatsApp +55 11 96851-8330.'));
  assert.ok(html.includes('Não é tratamento nem programa de saúde.'));
  assert.ok(html.includes('Voo, transporte até a Villa e passeios não estão incluídos.'));
  assert.equal(html.includes('responde com a proposta'), false);
  assert.equal(html.includes('sob proposta'), false);
  const schemas = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.ok(schemas.length > 0);
  for (const schema of schemas) {
    assert.equal(schema.includes('1.440'), false);
    assert.equal(schema.includes('1440'), false);
    assert.equal(schema.includes('R$'), false);
  }
});

const en = 'dist/en/post-new-year-detox/index.html';

test('página EN: sem preço e a reserva continua no WhatsApp', { skip: !existsSync(en) }, () => {
  const html = readFileSync(en, 'utf8');
  assert.equal(html.includes('/pt/lp/pagar-detox/'), false);
  assert.equal(html.includes('1.440'), false);
  assert.equal(html.includes('1440'), false);
  assert.equal(html.includes('wecarehosting'), false);
  assert.equal(html.includes('R$'), false);
  assert.ok(html.includes('https://wa.me/5511968518330?text='));
});
