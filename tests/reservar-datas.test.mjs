import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { DETOX, TEXTO_CANCELAMENTO } from '../src/data/detox-tabela.ts';
import { linkPagamento } from '../src/data/reveillon-tabela.ts';
import { checkoutReservar } from '../src/data/site.ts';
import { urlEntraNoSitemap } from '../src/i18n/routes.ts';
import {
  CANCELAMENTO_GERAL,
  CONTA_INFINITEPAY,
  DATA_LIMITE_RESERVA,
  DIARIA_GERAL_PP,
  LIMPEZA_ESTADIA,
  MSG_LIMITE,
  NOTA_CANCELAMENTO_WHATSAPP,
  NOTA_DETOX,
  NOITE_ANO_NOVO_PP,
  TEXTO_BASE,
  TEXTO_TARIFA,
  PACOTE_REVEILLON_HREF,
  PRECO_PUBLICO_LIBERADO,
  TEXTO_CARTAO,
  TEXTO_FORA,
  TEXTO_PAGAMENTO,
  cotarDatas,
  hojeEmSaoPaulo,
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

test('2 adultos, 2 noites em 01–03/03/2027 = 3.750, sem link enquanto o cancelamento é null', () => {
  assert.equal(PRECO_PUBLICO_LIBERADO, true);
  assert.equal(DIARIA_GERAL_PP, 850);
  assert.equal(LIMPEZA_ESTADIA, 350);
  assert.equal(CANCELAMENTO_GERAL, null);
  const r = cotarDatas({ checkIn: '2027-03-01', checkOut: '2027-03-03', ...duplo }, { hoje: '2027-01-01' });
  assert.equal(r.ok, true);
  assert.equal(r.familia, 'geral');
  assert.equal(r.total, 3750);
  assert.equal(r.destino, 'whatsapp');
  assert.equal(r.linkPagamento, null);
  assert.equal(r.textoCancelamento, null);
  assert.equal(r.notaCancelamento, NOTA_CANCELAMENTO_WHATSAPP);
  assert.match(r.conta, /^R\$ 850 × 2 adultos × 2 noites \+ R\$ 350 de limpeza = R\$\s*3\.750,00$/);
  const texto = decodeURIComponent(r.linkWhatsapp.split('text=')[1]);
  assert.match(texto, /01\/03\/2027/);
  assert.match(texto, /03\/03\/2027/);
  assert.match(texto, /2 adultos/);
  assert.match(texto, /3\.750/);

  const comRegra = cotarDatas(
    { checkIn: '2027-03-01', checkOut: '2027-03-03', ...duplo },
    { hoje: '2027-01-01', cancelamentoGeral: 'Regra de teste.' },
  );
  assert.equal(comRegra.destino, 'infinitepay');
  assert.equal(comRegra.textoCancelamento, 'Regra de teste.');
  assert.equal(comRegra.notaCancelamento, null);
  assert.equal(comRegra.linkPagamento, linkPagamento('wecarehosting', 3750));
});

test('check-out em 01/05/2027 tem preço; 02/05 ou check-in em maio vai para o WhatsApp', () => {
  assert.equal(DATA_LIMITE_RESERVA, '2027-05-01');
  assert.equal(MSG_LIMITE, 'Para datas a partir de maio de 2027, fale com a gente no WhatsApp.');
  const ate = cotarDatas({ checkIn: '2027-04-29', checkOut: '2027-05-01', ...duplo }, { hoje: '2027-01-01' });
  assert.equal(ate.ok, true);
  assert.equal(ate.total, 3750);
  assert.equal(ate.conta !== null, true);
  const depois = cotarDatas({ checkIn: '2027-04-30', checkOut: '2027-05-02', ...duplo }, { hoje: '2027-01-01' });
  assert.equal(depois.motivo, 'limite');
  assert.equal(depois.destino, 'whatsapp');
  assert.equal(depois.total, null);
  assert.equal(depois.conta, null);
  assert.equal(depois.linkPagamento, null);
  assert.ok(depois.linkWhatsapp?.startsWith('https://wa.me/5511968518330?text='));
  for (const checkIn of ['2027-05-01', '2027-05-10', '2027-06-01']) {
    const r = cotarDatas({ checkIn, checkOut: isoMais(checkIn, 2), ...duplo }, { hoje: '2027-01-01' });
    assert.equal(r.motivo, 'limite', checkIn);
    assert.equal(r.destino, 'whatsapp', checkIn);
    assert.equal(r.total, null, checkIn);
    assert.equal(r.linkPagamento, null, checkIn);
  }
  const pagina = readFileSync('src/components/CheckoutDatas.astro', 'utf8');
  assert.match(pagina, /saidaInput\.max = DATA_LIMITE_RESERVA/);
  assert.match(pagina, /limite: MSG_LIMITE/);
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

  const limite = cotarDatas({ checkIn: '2027-03-01', checkOut: '2027-03-03', single: 0, duplo: 13, triplo: 0, cri03: 0, cri412: 0 }, { hoje: '2027-01-01' });
  assert.equal(limite.pessoas, 26);
  assert.equal(limite.motivo, 'lotacao');
  assert.equal(limite.total, null);
  assert.equal(limite.linkPagamento, null);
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

test('Reservar em português abre o calendário; EN/ES/DE/JA abrem o WhatsApp da home', () => {
  assert.equal(checkoutReservar('/pt/'), '/pt/reservar-datas/');
  assert.equal(checkoutReservar('/pt/pousada/'), '/pt/reservar-datas/');
  assert.match(checkoutReservar('/pt/reveillon/'), /\/pt\/lp\/pagar-reveillon\//);
  assert.equal(checkoutReservar('/pt/detox-pos-ano-novo/'), '/pt/lp/pagar-detox/#reservar');
  assert.equal(checkoutReservar('/pt/lp/detox-pos-reveillon/'), '/pt/lp/pagar-detox/#reservar');
  for (const idioma of ['en', 'es', 'de', 'ja']) {
    const dic = JSON.parse(readFileSync(`src/i18n/${idioma}.json`, 'utf8'));
    const href = checkoutReservar(`/${idioma}/`);
    assert.equal(href.startsWith('https://wa.me/5511968518330?text='), true, idioma);
    assert.equal(decodeURIComponent(href.split('text=')[1]), dic.whatsapp.home, idioma);
    assert.equal(href.includes('/pt/'), false, idioma);
    const interno = checkoutReservar(`/${idioma}/lodge/`);
    assert.equal(interno.includes('/pt/lp/'), false, idioma);
  }
  assert.match(checkoutReservar('/en/post-new-year-detox/'), /wa\.me\/5511968518330/);
  assert.equal(urlEntraNoSitemap('https://villaarapiuns.com.br/pt/reservar-datas/'), false);
});

test('na home PT o Reserve pelo link genérico abre o calendário e o pacote de Réveillon fica na barra e no card', () => {
  const home = readFileSync('src/content-pages/Home.astro', 'utf8');
  assert.match(home, /href="\/pt\/reservar-datas\/"[^>]*>Reserve pelo link/);
  assert.doesNotMatch(home, /linkCheckoutReveillon|pagar-reveillon/);
  const barra = readFileSync('src/components/BarraPromo.astro', 'utf8');
  assert.match(barra, /pagar-reveillon/);
  assert.match(barra, /Reserve pelo link/);
  const cards = readFileSync('src/components/PromoPacotes.astro', 'utf8');
  assert.match(cards, /linkCheckoutReveillon/);
  assert.match(cards, /Reserve pelo link/);
});

test('check-in antes de hoje em São Paulo não tem preço', () => {
  const passado = cotarDatas(
    { checkIn: '2026-12-01', checkOut: '2026-12-03', ...duplo },
    { hoje: '2026-12-13' },
  );
  assert.equal(passado.motivo, 'passado');
  assert.equal(passado.destino, 'nenhum');
  assert.equal(passado.total, null);
  assert.equal(passado.linkPagamento, null);
  const hoje = cotarDatas(
    { checkIn: '2026-12-13', checkOut: '2026-12-15', ...duplo },
    { hoje: '2026-12-13' },
  );
  assert.notEqual(hoje.motivo, 'passado');
  assert.equal(hojeEmSaoPaulo(new Date('2026-12-13T15:00:00Z')), '2026-12-13');
  assert.equal(hojeEmSaoPaulo(new Date('2026-12-13T02:30:00Z')), '2026-12-12');
});

test('30/12/2027 e o Detox de 2028 não saem a 850', () => {
  const virada = cotarDatas({ checkIn: '2027-12-30', checkOut: '2028-01-01', ...duplo }, { hoje: '2027-01-01' });
  assert.equal(virada.destino, 'whatsapp');
  assert.equal(virada.total, null);
  assert.equal(virada.linkPagamento, null);
  assert.equal(String(virada.linkWhatsapp).includes('850'), false);

  const detox = cotarDatas({ checkIn: '2028-01-02', checkOut: '2028-01-04', ...duplo }, { hoje: '2027-01-01' });
  assert.equal(detox.destino, 'whatsapp');
  assert.equal(detox.total, null);
  assert.equal(detox.linkPagamento, null);
  assert.notEqual(detox.familia, 'detox');
});

test('18–20/02/2027 está sob consulta e vai para o WhatsApp', () => {
  const r = cotarDatas({ checkIn: '2027-02-18', checkOut: '2027-02-20', ...duplo }, { hoje: '2027-01-01' });
  assert.equal(r.motivo, 'consulta');
  assert.equal(r.destino, 'whatsapp');
  assert.equal(r.total, null);
  assert.equal(r.linkPagamento, null);
});

test('4 pessoas num bangalô e 10 adultos vão para o WhatsApp', () => {
  const quatro = cotarDatas(
    { checkIn: '2027-03-01', checkOut: '2027-03-03', single: 0, duplo: 0, triplo: 1, cri03: 0, cri412: 1 },
    { hoje: '2027-01-01' },
  );
  assert.equal(quatro.pessoas, 4);
  assert.equal(quatro.bangalos, 1);
  assert.equal(quatro.motivo, 'lotacao');
  assert.equal(quatro.total, null);
  assert.equal(quatro.linkPagamento, null);

  const bebes = cotarDatas(
    { checkIn: '2027-03-01', checkOut: '2027-03-03', single: 0, duplo: 1, triplo: 0, cri03: 2, cri412: 0 },
    { hoje: '2027-01-01' },
  );
  assert.equal(bebes.pessoas, 4);
  assert.equal(bebes.motivo, 'lotacao');

  const dez = cotarDatas(
    { checkIn: '2027-03-01', checkOut: '2027-03-03', single: 0, duplo: 5, triplo: 0, cri03: 0, cri412: 0 },
    { hoje: '2027-01-01' },
  );
  assert.equal(dez.adultos, 10);
  assert.equal(dez.motivo, 'lotacao');
  assert.equal(dez.total, null);
  assert.equal(dez.destino, 'whatsapp');
});

test('Detox com criança de 4 a 12 separa a linha e o total fecha', () => {
  const r = cotarDatas({
    checkIn: '2027-01-02',
    checkOut: '2027-01-04',
    single: 0,
    duplo: 1,
    triplo: 0,
    cri03: 0,
    cri412: 1,
  }, { hoje: '2027-01-01' });
  assert.equal(r.total, 4800);
  assert.equal(r.destino, 'infinitepay');
  assert.match(r.conta, /R\$ 960 × 2 adultos × 2 noites \+ 50% de R\$ 960 × 1 criança × 2 noites/);
  assert.match(r.conta, /4\.800,00/);
  assert.doesNotMatch(r.conta, /1 crianças|1 adultos|2 pessoas/);
  const um = cotarDatas({
    checkIn: '2027-01-02',
    checkOut: '2027-01-04',
    single: 1,
    duplo: 0,
    triplo: 0,
    cri03: 0,
    cri412: 0,
  }, { hoje: '2027-01-01' });
  assert.match(um.conta, /1 adulto/);
  assert.doesNotMatch(um.conta, /1 adultos/);
  assert.equal(NOTA_DETOX, 'Vivência de bem-estar, não é tratamento.');
  assert.match(readFileSync('src/components/CheckoutDatas.astro', 'utf8'), /data-detox-nota hidden>\{NOTA_DETOX\}/);
  assert.match(readFileSync('src/components/CheckoutDatas.astro', 'utf8'), /data-pagamento hidden/);
  assert.match(readFileSync('src/components/CheckoutDatas.astro', 'utf8'), /pagamento\.hidden = r\.destino !== 'infinitepay'/);
  assert.match(readFileSync('src/components/CheckoutDatas.astro', 'utf8'), /cartao\.hidden = r\.destino !== 'infinitepay'/);
  assert.doesNotMatch(readFileSync('src/components/CheckoutDatas.astro', 'utf8'), /Yoga e meditação guiadas|criança\(s\)/);
  assert.match(readFileSync('src/data/detox-tabela.ts', 'utf8'), /Yoga e meditação guiadas/);
  const duas = cotarDatas({
    checkIn: '2027-01-02',
    checkOut: '2027-01-04',
    single: 0,
    duplo: 2,
    triplo: 0,
    cri03: 0,
    cri412: 2,
  }, { hoje: '2027-01-01' });
  assert.equal(duas.total, 9600);
  assert.match(duas.conta, /2 crianças/);
  assert.doesNotMatch(duas.conta, /criança\(s\)/);
});

test('estadia de Detox mostra o cancelamento da tabela, sem copiar o texto', () => {
  const r = cotarDatas({ checkIn: '2027-01-02', checkOut: '2027-01-04', ...duplo }, { hoje: '2027-01-01' });
  assert.equal(r.textoCancelamento, TEXTO_CANCELAMENTO);
  assert.match(r.conta, /960 × 2 adultos × 2 noites/);
  assert.doesNotMatch(r.conta, /1 adultos|1 crianças/);
  const checkout = readFileSync('src/components/CheckoutDatas.astro', 'utf8');
  assert.match(checkout, /TEXTO_CANCELAMENTO/);
  assert.doesNotMatch(checkout, /reembolso de 100%/);
});

test('28, 29, 30/12 ou 01/01 não geram preço nem link, mesmo com 31/12 no meio', () => {
  for (const [checkIn, checkOut] of [
    ['2026-12-28', '2026-12-30'],
    ['2026-12-29', '2026-12-31'],
    ['2026-12-30', '2027-01-01'],
    ['2026-12-31', '2027-01-02'],
    ['2027-01-01', '2027-01-03'],
  ]) {
    const r = cotarDatas({ checkIn, checkOut, ...duplo }, { hoje: '2026-12-01' });
    assert.equal(r.total, null, checkIn);
    assert.equal(r.linkPagamento, null, checkIn);
    assert.equal(r.destino, 'whatsapp', checkIn);
  }
  assert.equal(precoNoiteAnoNovo(2), 6000);
});

test('a tarifa aparece por extenso e a cópia nova não usa os atalhos proibidos', () => {
  assert.match(TEXTO_TARIFA, /R\$ 850 por pessoa por noite, com bangalô e café da manhã, almoço e jantar incluídos, mais R\$ 350 de limpeza por estadia/);
  assert.match(TEXTO_BASE, /Por pessoa, por noite; até 3 pessoas por bangalô/);
  assert.match(TEXTO_BASE, /No single, 1 pessoa paga R\$ 850 por noite/);
  const arquivos = [
    'src/data/tarifa-geral.ts',
    'src/data/datas-sob-consulta.ts',
    'src/components/CheckoutDatas.astro',
    'src/pages/pt/reservar-datas.astro',
  ];
  for (const arquivo of arquivos) {
    const texto = readFileSync(arquivo, 'utf8');
    assert.doesNotMatch(texto, /todas as refeições/i, arquivo);
    assert.doesNotMatch(texto, /\bbarco\b/i, arquivo);
    assert.doesNotMatch(texto, /\blancha\b/i, arquivo);
    assert.doesNotMatch(texto, /vagas limitadas/i, arquivo);
    assert.doesNotMatch(texto, /de\/por/i, arquivo);
    assert.doesNotMatch(texto, /line-through|<del\b|<s\b/i, arquivo);
    assert.doesNotMatch(texto, /sem preço automático|ainda não tem preço|valor para crianças|não está definido/i, arquivo);
  }
  for (const idioma of ['en', 'es', 'de', 'ja']) {
    const dic = JSON.parse(readFileSync(`src/i18n/${idioma}.json`, 'utf8'));
    assert.equal(dic.modo.condPousada.includes('4'), false, idioma);
    assert.doesNotMatch(dic.modo.condPousada, /R\$|850|350/);
  }
  const pt = JSON.parse(readFileSync('src/i18n/pt.json', 'utf8'));
  assert.equal(pt.modo.condPousada, '2 noites · bangalô duplo');
});

function listarTexto(dir, acc = []) {
  for (const nome of readdirSync(dir)) {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) {
      listarTexto(caminho, acc);
      continue;
    }
    if (/\.(astro|ts|tsx|js|mjs|cjs|json|md|txt|css|html|svg|xml)$/i.test(nome)) acc.push(caminho);
  }
  return acc;
}

test('areia branca não aparece em src nem em public', () => {
  for (const raiz of ['src', 'public']) {
    for (const arquivo of listarTexto(raiz)) {
      assert.doesNotMatch(readFileSync(arquivo, 'utf8'), /areia branca/i, arquivo);
    }
  }
});

test('llms.txt publica a diária geral e não o preço da semana do Réveillon', () => {
  const llms = readFileSync('public/llms.txt', 'utf8');
  assert.match(llms, /Portuguese direct booking for any date is at https:\/\/villaarapiuns\.com\.br\/pt\/reservar-datas\/ \(minimum 2 nights\)\./);
  assert.match(llms, /On ordinary dates the page shows the amount and the stay is closed only on WhatsApp/);
  assert.match(llms, /Card payment applies only to the Réveillon and Detox packages/);
  assert.doesNotMatch(llms, /full payment by card at https:\/\/villaarapiuns\.com\.br\/pt\/reservar-datas\//);
  assert.match(llms, /a 30% deposit holds the dates; the balance is due in full seven days before check-in/);
  assert.match(llms, /large groups and exclusive use of the Villa/);
  assert.match(llms, /Individual Réveillon and Detox bookings are paid in full online; large groups on these dates also arrange the deposit on WhatsApp\./);
  assert.doesNotMatch(llms, /Payment, packages and groups/);
  assert.match(llms, /Outside the Réveillon week and the Detox, the rate is R\$ 850 per person per night, including the bungalow with breakfast, lunch and dinner, plus R\$ 350 cleaning per stay/);
  assert.match(llms, /The price shown on the site applies to stays until 01\/05\/2027/);
  assert.match(llms, /Réveillon is the 5-night package, paid in full by card, at https:\/\/villaarapiuns\.com\.br\/pt\/lp\/pagar-reveillon\//);
  assert.match(llms, /Detox is paid in full by card at https:\/\/villaarapiuns\.com\.br\/pt\/lp\/pagar-detox\//);
  assert.match(llms, /English, Spanish, German and Japanese book via WhatsApp \+55 11 96851-8330/);
  assert.match(llms, /30% deposit holds the dates; the balance is due in full seven days before check-in/);
  assert.doesNotMatch(llms, /No prices are published/);
  assert.doesNotMatch(llms, /The online checkout exists only in Portuguese/);
  assert.doesNotMatch(llms, /3[,.]?000|31\/12|NOITE_ANO_NOVO/);
  assert.doesNotMatch(llms, /Cancellation, direct booking|cancellation for general dates/i);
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
  /(?<!não é )\btratamento\b/i,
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
  const tag = (html, cta) => html.match(new RegExp(`<a\\b[^>]*data-cta="${cta}"[^>]*>`, 'i'))?.[0] ?? '';
  assert.match(tag(home, 'reservar_header'), /href="\/pt\/reservar-datas\/"/);
  assert.match(tag(home, 'reservar_rodape'), /href="\/pt\/reservar-datas\/"/);
  assert.match(tag(home, 'reservar_datas_home'), /href="\/pt\/reservar-datas\/"/);
  assert.match(home, /utm_content=barra-promo/);
  assert.match(home, /utm_content=home-card/);
  assert.match(home, /href="\/pt\/lp\/pagar-reveillon\/\?utm_source=site/);

  const en = readFileSync('dist/en/index.html', 'utf8');
  const headerEn = tag(en, 'reservar_header');
  assert.match(headerEn, /https:\/\/wa\.me\/5511968518330\?text=/);
  assert.match(decodeURIComponent(headerEn), /would like to know dates and rates/);
  assert.doesNotMatch(headerEn, /pagar-reveillon|reservar-datas/);

  const lp = readFileSync('dist/pt/lp/reveillon/index.html', 'utf8');
  const headerLp = lp.match(/<a\b[^>]*data-cta="reservar_header"[^>]*>/i)?.[0] ?? '';
  assert.match(headerLp, /pagar-reveillon/);
  assert.doesNotMatch(headerLp, /reservar-datas/);

  const detox = readFileSync('dist/pt/lp/pagar-detox/index.html', 'utf8');
  assert.equal(detox.includes('850'), false);
  for (const idioma of ['en', 'es', 'de', 'ja']) {
    const paginaIdioma = readFileSync(`dist/${idioma}/index.html`, 'utf8');
    assert.equal(paginaIdioma.includes('R$ 850'), false, idioma);
    assert.equal(paginaIdioma.includes('850 por pessoa'), false, idioma);
  }

  const mapas = readdirSync('dist').filter((nome) => nome.startsWith('sitemap') && nome.endsWith('.xml'));
  const sitemap = mapas.map((nome) => readFileSync(`dist/${nome}`, 'utf8')).join('\n');
  assert.doesNotMatch(sitemap, /reservar-datas/);
});
