import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import { DETOX } from '../src/data/detox-tabela.ts';
import { linkPagamento } from '../src/data/reveillon-tabela.ts';
import { checkoutReservar } from '../src/data/site.ts';
import { urlEntraNoSitemap } from '../src/i18n/routes.ts';
import {
  CONTA_INFINITEPAY,
  DIARIA_GERAL_PP,
  LIMPEZA_ESTADIA,
  NOITE_ANO_NOVO_PP,
  PACOTE_REVEILLON_HREF,
  PRECO_PUBLICO_LIBERADO,
  TEXTO_CARTAO,
  TEXTO_FORA,
  TEXTO_PAGAMENTO,
  cotarDatas,
  isoMais,
  precoNoiteAnoNovo,
} from '../src/data/tarifa-geral.ts';

const duplo = { single: 0, duplo: 1, triplo: 0, cri03: 0, cri412: 0 };

test('estadia mínima de 2 noites', () => {
  const r = cotarDatas({ checkIn: '2027-03-10', checkOut: '2027-03-11', ...duplo });
  assert.equal(r.motivo, 'noites');
  assert.equal(r.destino, 'nenhum');
  assert.equal(r.total, null);
  assert.equal(r.linkPagamento, null);
});

test('noite de 28 a 30/12 ou 01/01 vai para o WhatsApp, sem total', () => {
  for (const iso of ['2026-12-28', '2026-12-29', '2026-12-30', '2027-01-01']) {
    const r = cotarDatas({ checkIn: iso, checkOut: isoMais(iso, 2), ...duplo });
    assert.equal(r.destino, 'whatsapp', iso);
    assert.equal(r.motivo, 'sem-preco', iso);
    assert.equal(r.total, null, iso);
    assert.equal(r.linkPagamento, null, iso);
    assert.equal(r.mostraPacoteReveillon, true, iso);
    assert.ok(r.linkWhatsapp?.startsWith('https://wa.me/5511968518330?text='), iso);
    assert.equal(r.linkWhatsapp.includes('850'), false, iso);
  }
});

test('check-in em 01/01 não é data inválida: a noite não tem preço automático', () => {
  const r = cotarDatas({ checkIn: '2027-01-01', checkOut: '2027-01-03', ...duplo });
  assert.notEqual(r.motivo, 'datas');
  assert.equal(r.destino, 'whatsapp');
  assert.equal(DETOX.checkInMin, '2027-01-01');
});

test('uma noite de 31/12 para 2 adultos = 6.000, mesmo com o mínimo de 2 noites na UI', () => {
  assert.equal(NOITE_ANO_NOVO_PP, 3000);
  assert.equal(precoNoiteAnoNovo(2), 6000);
  const sozinha = cotarDatas({ checkIn: '2026-12-31', checkOut: '2027-01-01', ...duplo });
  assert.equal(sozinha.motivo, 'noites');
  assert.equal(sozinha.total, null);
  const comVizinha = cotarDatas({ checkIn: '2026-12-30', checkOut: '2027-01-01', ...duplo });
  assert.equal(comVizinha.destino, 'whatsapp');
  assert.equal(comVizinha.total, null);
  assert.equal(comVizinha.mostraPacoteReveillon, true);
});

test('Detox 02–04/01, 1 duplo, 2 adultos = 3.840, pagamento integral', () => {
  const r = cotarDatas({ checkIn: '2027-01-02', checkOut: '2027-01-04', ...duplo });
  assert.equal(r.ok, true);
  assert.equal(r.familia, 'detox');
  assert.equal(r.noites, 2);
  assert.equal(r.adultos, 2);
  assert.equal(r.total, 3840);
  assert.equal(String(r.total).includes('850'), false);
  assert.equal(r.destino, 'infinitepay');
  assert.equal(r.linkPagamento, 'https://pay.infinitepay.io/wecarehosting/3840,00');
  assert.equal(r.linkPagamento, linkPagamento(CONTA_INFINITEPAY, 3840));
  assert.equal(CONTA_INFINITEPAY, 'wecarehosting');
});

test('2 adultos, 2 noites em data geral = 3.750, inclusive no Carnaval', () => {
  assert.equal(PRECO_PUBLICO_LIBERADO, true);
  assert.equal(DIARIA_GERAL_PP, 850);
  assert.equal(LIMPEZA_ESTADIA, 350);
  for (const [checkIn, checkOut] of [['2027-03-10', '2027-03-12'], ['2027-02-06', '2027-02-08']]) {
    const r = cotarDatas({ checkIn, checkOut, ...duplo });
    assert.equal(r.ok, true, checkIn);
    assert.equal(r.familia, 'geral', checkIn);
    assert.equal(r.total, 850 * 2 * 2 + 350, checkIn);
    assert.equal(r.total, 3750, checkIn);
    assert.equal(r.destino, 'infinitepay', checkIn);
    assert.equal(r.linkPagamento, linkPagamento('wecarehosting', 3750), checkIn);
    assert.equal(r.mostraPacoteReveillon, false, checkIn);
  }
});

test('criança em data geral não tem preço e vai para o WhatsApp', () => {
  for (const criancas of [{ cri03: 1, cri412: 0 }, { cri03: 0, cri412: 1 }]) {
    const r = cotarDatas({ checkIn: '2027-03-10', checkOut: '2027-03-12', ...duplo, ...criancas });
    assert.equal(r.destino, 'whatsapp');
    assert.equal(r.motivo, 'criancas');
    assert.equal(r.total, null);
    assert.equal(r.linkPagamento, null);
    const texto = decodeURIComponent(r.linkWhatsapp.split('text=')[1]);
    assert.match(texto, /10\/03\/2027/);
    assert.match(texto, /12\/03\/2027/);
    assert.match(texto, /2 adultos/);
    assert.equal(texto.includes('850'), false);
    assert.equal(texto.includes('3750'), false);
  }
});

test('com o preço público fechado, data geral não mostra valor', () => {
  const r = cotarDatas(
    { checkIn: '2027-03-10', checkOut: '2027-03-12', ...duplo },
    { precoPublicoLiberado: false },
  );
  assert.equal(r.destino, 'whatsapp');
  assert.equal(r.motivo, 'oculto');
  assert.equal(r.total, null);
  assert.equal(r.linkPagamento, null);
});

test('acima de 26 hóspedes ou de 13 bangalôs fica bloqueado', () => {
  const gente = cotarDatas({ checkIn: '2027-03-10', checkOut: '2027-03-12', single: 0, duplo: 0, triplo: 9, cri03: 0, cri412: 0 });
  assert.equal(gente.pessoas, 27);
  assert.equal(gente.motivo, 'capacidade');
  assert.equal(gente.destino, 'nenhum');
  assert.equal(gente.total, null);

  const bangalos = cotarDatas({ checkIn: '2027-03-10', checkOut: '2027-03-12', single: 0, duplo: 14, triplo: 0, cri03: 0, cri412: 0 });
  assert.equal(bangalos.bangalos, 14);
  assert.equal(bangalos.motivo, 'capacidade');
  assert.equal(bangalos.total, null);

  const limite = cotarDatas({ checkIn: '2027-03-10', checkOut: '2027-03-12', single: 0, duplo: 13, triplo: 0, cri03: 0, cri412: 0 });
  assert.equal(limite.pessoas, 26);
  assert.equal(limite.ok, true);
});

test('Detox misturado com outra noite vai para o WhatsApp', () => {
  const r = cotarDatas({ checkIn: '2027-01-09', checkOut: '2027-01-11', ...duplo });
  assert.equal(r.destino, 'whatsapp');
  assert.equal(r.motivo, 'mistura');
  assert.equal(r.total, null);
});

test('o pacote de Réveillon continua no link existente, sem preço novo', () => {
  assert.equal(PACOTE_REVEILLON_HREF, '/pt/lp/pagar-reveillon/');
  const tabela = readFileSync('src/data/reveillon-tabela.ts', 'utf8');
  assert.match(tabela, /precoPessoa: 7650/);
  assert.match(tabela, /precoPessoa: 5100/);
  assert.match(tabela, /precoPessoa: 4250/);
});

test('Reservar em português abre o calendário; Réveillon, Detox e os outros idiomas ficam', () => {
  assert.equal(checkoutReservar('/pt/'), '/pt/reservar-datas/');
  assert.equal(checkoutReservar('/pt/pousada/'), '/pt/reservar-datas/');
  assert.match(checkoutReservar('/pt/reveillon/'), /\/pt\/lp\/pagar-reveillon\//);
  assert.equal(checkoutReservar('/pt/detox-pos-ano-novo/'), '/pt/lp/pagar-detox/#reservar');
  assert.equal(checkoutReservar('/pt/lp/detox-pos-reveillon/'), '/pt/lp/pagar-detox/#reservar');
  for (const idioma of ['/en/', '/es/', '/de/', '/ja/']) {
    const href = checkoutReservar(idioma);
    assert.equal(href.includes('/pt/reservar-datas/'), false, idioma);
    assert.match(href, /\/pt\/lp\/pagar-reveillon\//, idioma);
  }
  assert.equal(urlEntraNoSitemap('https://villaarapiuns.com.br/pt/reservar-datas/'), false);
});

const NOVOS = [
  'src/data/tarifa-geral.ts',
  'src/components/CheckoutDatas.astro',
  'src/pages/pt/reservar-datas.astro',
];

const PROIBIDOS = [
  /\bbarco\b/i,
  /\blancha\b/i,
  /passeios inclusos/i,
  /todas as refeições/i,
  /todas as refeicoes/i,
  /\bpensão\b/i,
  /\bpensao\b/i,
  /sem juros/i,
  /vagas limitadas/i,
  /pôr do sol/i,
  /por do sol/i,
  /areia branca/i,
  /pé na areia/i,
  /pe na areia/i,
  /\bcaribe\b/i,
  /perto de/i,
  /\bcura\b/i,
  /\btratamento\b/i,
  /\bterapia\b/i,
  /\bpix\b/i,
  /c[oó]digo promocional/i,
  /we care/i,
];

test('palavras proibidas não entram nos arquivos novos', () => {
  for (const arquivo of NOVOS) {
    const texto = readFileSync(arquivo, 'utf8');
    for (const regra of PROIBIDOS) assert.doesNotMatch(texto, regra, `${arquivo} ${regra}`);
    assert.equal(texto.includes('data-pix'), false, arquivo);
    assert.equal(texto.includes('data-codigo'), false, arquivo);
  }
  const pagina = readFileSync('src/pages/pt/reservar-datas.astro', 'utf8');
  const checkout = readFileSync('src/components/CheckoutDatas.astro', 'utf8');
  assert.equal(/\b850\b/.test(pagina + checkout), false);
  assert.match(checkout, /TEXTO_CARTAO/);
  assert.match(checkout, /TEXTO_PAGAMENTO/);
  assert.equal(TEXTO_CARTAO, 'Cartão de crédito em até 12x, pela InfinitePay.');
  assert.equal(TEXTO_PAGAMENTO, 'A reserva direta no site é com pagamento integral no cartão. Sinal só para grupos grandes, pelo WhatsApp +55 11 96851-8330.');
  assert.equal(TEXTO_FORA, 'Voo, transporte até a Villa e passeios não estão incluídos.');
});

test('850 não aparece nas páginas de Detox', () => {
  for (const arquivo of [
    'src/data/detox-tabela.ts',
    'src/components/CheckoutDetox.astro',
    'src/pages/pt/lp/pagar-detox.astro',
    'src/pages/pt/lp/detox-pos-reveillon.astro',
    'src/content-pages/Detox.astro',
  ]) {
    assert.equal(/\b850\b/.test(readFileSync(arquivo, 'utf8')), false, arquivo);
  }
});

const htmlDatas = 'dist/pt/reservar-datas/index.html';

test('a página publicada é noindex, sem preço pronto e sem as palavras proibidas', { skip: !existsSync(htmlDatas) }, () => {
  const html = readFileSync(htmlDatas, 'utf8');
  assert.match(html, /name="robots" content="noindex, follow"/);
  assert.match(html, /data-tag="wecarehosting"/);
  assert.match(html, /Cartão de crédito em até 12x, pela InfinitePay\./);
  assert.match(html, /A reserva direta no site é com pagamento integral no cartão\. Sinal só para grupos grandes, pelo WhatsApp \+55 11 96851-8330\./);
  assert.match(html, /Voo, transporte até a Villa e passeios não estão incluídos\./);
  assert.match(html, /Café da manhã, almoço e jantar incluídos\./);
  assert.match(html, /Reservar pelo WhatsApp/);
  assert.match(html, /5511968518330/);
  assert.match(html, /reservas@villaarapiuns\.com\.br/);
  assert.doesNotMatch(html, /pay\.infinitepay\.io\/[a-z0-9]+\/\d/);
  const formulario = html.match(/<form\b[\s\S]*?<\/form>/)?.[0] ?? '';
  assert.doesNotMatch(formulario, /data-pix|data-codigo|data-promo|name="codigo"/);
  assert.equal(html.includes('"@type":"Offer"'), false);
  for (const regra of PROIBIDOS) assert.doesNotMatch(html, regra, regra.toString());

  const home = readFileSync('dist/pt/index.html', 'utf8');
  const header = home.match(/<a\b[^>]*data-cta="reservar_header"[^>]*>/i)?.[0] ?? '';
  assert.match(header, /href="\/pt\/reservar-datas\/"/);
  const rodape = home.match(/<a\b[^>]*data-cta="reservar_rodape"[^>]*>/i)?.[0] ?? '';
  assert.match(rodape, /href="\/pt\/reservar-datas\/"/);

  const en = readFileSync('dist/en/index.html', 'utf8');
  const headerEn = en.match(/<a\b[^>]*data-cta="reservar_header"[^>]*>/i)?.[0] ?? '';
  assert.doesNotMatch(headerEn, /reservar-datas/);
  assert.match(headerEn, /pagar-reveillon/);

  const lp = readFileSync('dist/pt/lp/reveillon/index.html', 'utf8');
  const headerLp = lp.match(/<a\b[^>]*data-cta="reservar_header"[^>]*>/i)?.[0] ?? '';
  assert.match(headerLp, /pagar-reveillon/);
  assert.doesNotMatch(headerLp, /reservar-datas/);

  const detox = readFileSync('dist/pt/lp/pagar-detox/index.html', 'utf8');
  assert.equal(detox.includes('850'), false);

  const mapas = readdirSync('dist').filter((nome) => nome.startsWith('sitemap') && nome.endsWith('.xml'));
  const sitemap = mapas.map((nome) => readFileSync(`dist/${nome}`, 'utf8')).join('\n');
  assert.doesNotMatch(sitemap, /reservar-datas/);
});
