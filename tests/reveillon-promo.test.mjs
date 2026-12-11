import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

import {
  MSG_CODIGO_ENCERRADO,
  MSG_CODIGO_INVALIDO,
  MSG_CODIGO_OK,
  MSG_CODIGO_VAZIO,
  NOTA_CRIANCAS,
  REVEILLON,
  TEXTO_ABRINDO,
  TEXTO_CARTAO,
  TEXTO_GRUPO,
  TEXTO_PAGAMENTO_REVEILLON,
  TEXTO_PIX_CONFERE,
  TEXTO_PROMESSA,
  TEXTO_REFEICOES,
  avaliarCodigo,
  cotar,
  horaDaOrigem,
  instanteEfetivo,
  linkPagamento,
  precoComDesconto,
  promocaoAberta,
  valorLink,
} from '../src/data/reveillon-tabela.ts';

const FIM = Date.parse(REVEILLON.fim);
const ANTES = Date.parse('2026-11-28T12:00:00-03:00');
const DEPOIS = Date.parse('2026-11-29T00:00:00-03:00');

function cotarRev({ single = 0, duplo = 0, triplo = 0, cri03 = 0, cri412 = 0, desconto = false } = {}) {
  const qtd = [single, duplo, triplo];
  return cotar({
    linhas: REVEILLON.ocupacoes.map((o, i) => ({ pessoas: o.pessoas, precoPessoa: o.precoPessoa, qtd: qtd[i] })),
    cri03,
    cri412,
    noites: REVEILLON.noites,
    porNoite: false,
    descontoPct: desconto ? REVEILLON.descontoPct : 0,
    sinalPct: REVEILLON.sinalPct,
    totalBangalos: REVEILLON.totalBangalos,
    maxHospedes: REVEILLON.maxHospedes,
  });
}

test('tabela própria: 5 noites, por pessoa, check-in 28/12, preço público de 10/12/2026', () => {
  assert.equal(REVEILLON.checkIn, '2026-12-28');
  assert.equal(REVEILLON.noites, 5);
  assert.deepEqual(REVEILLON.ocupacoes.map((o) => [o.nome, o.pessoas, o.precoPessoa]), [
    ['Single', 1, 7650],
    ['Duplo', 2, 5100],
    ['Triplo', 3, 4250],
  ]);
  assert.equal(REVEILLON.tag, 'wecarehosting');
  assert.equal(REVEILLON.descontoPct, 15);
  assert.equal(REVEILLON.sinalPct, 30);
});

test('REVEILLON15 continua 15% do cheio anterior, não do preço público novo', () => {
  assert.equal(precoComDesconto(9000, 15), 7650);
  assert.equal(precoComDesconto(6000, 15), 5100);
  assert.equal(precoComDesconto(5000, 15), 4250);
  assert.equal(precoComDesconto(9000, 0), 9000);
  assert.equal(precoComDesconto(7650, 0), 7650);
});

function cotarCheioAnterior({ single = 0, duplo = 0, triplo = 0, cri03 = 0, cri412 = 0, desconto = true } = {}) {
  return cotar({
    linhas: [
      { pessoas: 1, precoPessoa: 9000, qtd: single },
      { pessoas: 2, precoPessoa: 6000, qtd: duplo },
      { pessoas: 3, precoPessoa: 5000, qtd: triplo },
    ],
    cri03,
    cri412,
    noites: REVEILLON.noites,
    porNoite: false,
    descontoPct: desconto ? REVEILLON.descontoPct : 0,
    sinalPct: REVEILLON.sinalPct,
    totalBangalos: REVEILLON.totalBangalos,
    maxHospedes: REVEILLON.maxHospedes,
  });
}

test('sem código: o público é single 7650, duplo 10200, triplo 12750', () => {
  const duplo = cotarRev({ duplo: 1 });
  assert.equal(duplo.total, 10200);
  assert.equal(duplo.sinal, 3060);
  assert.equal(duplo.pessoas, 2);
  assert.equal(cotarRev({ single: 1 }).total, 7650);
  assert.equal(cotarRev({ single: 1 }).sinal, 2295);
  assert.equal(cotarRev({ triplo: 1 }).total, 12750);
  assert.equal(cotarRev({ triplo: 1 }).sinal, 3825);
  const tres = cotarRev({ single: 1, duplo: 1, triplo: 1 });
  assert.equal(tres.total, 7650 + 10200 + 12750);
  assert.equal(tres.sinal, 9180);
});

test('com REVEILLON15 sobre o cheio anterior: single 7650, duplo 10200, triplo 12750', () => {
  assert.equal(cotarCheioAnterior({ single: 1 }).total, 7650);
  assert.equal(cotarCheioAnterior({ single: 1 }).sinal, 2295);
  const duplo = cotarCheioAnterior({ duplo: 1 });
  assert.equal(duplo.total, 10200);
  assert.equal(duplo.sinal, 3060);
  assert.equal(cotarCheioAnterior({ triplo: 1 }).total, 12750);
  assert.equal(cotarCheioAnterior({ triplo: 1 }).sinal, 3825);
});

test('criança no Réveillon é 50% do triplo da faixa, não da ocupação escolhida', async () => {
  const { parseTabela, totalTabela } = await import('../src/data/tabela-reveillon-2026.ts');
  const { readFileSync } = await import('node:fs');
  const mapa = parseTabela(readFileSync('src/data/tabela-reveillon-2026-v1.txt', 'utf8'));
  const duplo = { single: 0, duplo: 1, triplo: 0, cri03: 0, cri412: 1 };
  assert.equal(totalTabela(mapa, 'cheio', duplo).total, 10200 + 2125);
  assert.notEqual(totalTabela(mapa, 'cheio', duplo).total, 10200 + 2550);
  assert.equal(totalTabela(mapa, 'reveillon15', duplo).total, 12325);
  assert.equal(totalTabela(mapa, 'pix20', duplo).total, 11600);
  const bebe = totalTabela(mapa, 'cheio', { single: 0, duplo: 1, triplo: 0, cri03: 1, cri412: 0 });
  assert.equal(bebe.total, 10200);
  assert.equal(bebe.pessoas, 3);
});

test('o Pix de 20% não entra na conta e nenhum segundo desconto acumula', () => {
  const com = cotarCheioAnterior({ single: 1 });
  assert.equal(com.total, 7650);
  assert.notEqual(com.total, Math.round(7650 * 0.8));
  assert.equal(cotarCheioAnterior({ duplo: 1 }).total, 10200);
  assert.equal(cotarRev({ duplo: 1 }).total, 10200);
});

test('código: maiúsculas, espaços, inválido e vazio', () => {
  assert.equal(avaliarCodigo('REVEILLON15', ANTES), 'aplicado');
  assert.equal(avaliarCodigo('reveillon15', ANTES), 'aplicado');
  assert.equal(avaliarCodigo('  Reveillon 15 ', ANTES), 'aplicado');
  assert.equal(avaliarCodigo('FOO', ANTES), 'invalido');
  assert.equal(avaliarCodigo('REVEILLON10', ANTES), 'invalido');
  assert.equal(avaliarCodigo('   ', ANTES), 'vazio');
  assert.equal(MSG_CODIGO_INVALIDO, 'Código inválido. O preço continua o cheio.');
  assert.equal(MSG_CODIGO_VAZIO, 'Digite o código.');
  assert.equal(MSG_CODIGO_OK, 'REVEILLON15 aplicado. 15% de desconto.');
});

test('validade: 28/11/2026 23:59:59 BRT vale; o segundo seguinte encerra', () => {
  assert.equal(promocaoAberta(Date.parse('2026-11-28T23:59:58-03:00')), true);
  assert.equal(promocaoAberta(FIM), true);
  assert.equal(promocaoAberta(FIM + 999), true);
  assert.equal(promocaoAberta(FIM + 1000), false);
  assert.equal(promocaoAberta(DEPOIS), false);
  assert.equal(avaliarCodigo('REVEILLON15', FIM), 'aplicado');
  assert.equal(avaliarCodigo('REVEILLON15', DEPOIS), 'encerrado');
  assert.equal(avaliarCodigo('nao-existe', DEPOIS), 'encerrado');
  assert.equal(MSG_CODIGO_ENCERRADO, 'Código encerrado.');
  const depois = cotarRev({ duplo: 1, desconto: false });
  assert.equal(depois.total, 10200);
});

test('link da InfinitePay: vírgula e dois decimais, valor já com desconto', () => {
  assert.equal(valorLink(1234.56), '1234,56');
  assert.equal(valorLink(3600), '3600,00');
  assert.equal(valorLink(10.2), '10,20');
  const sem = cotarRev({ duplo: 1 });
  const com = cotarCheioAnterior({ duplo: 1 });
  assert.equal(sem.total, 10200);
  assert.equal(linkPagamento(REVEILLON.tag, sem.total), 'https://pay.infinitepay.io/wecarehosting/10200,00');
  assert.equal(linkPagamento('wecarehosting', sem.sinal), 'https://pay.infinitepay.io/wecarehosting/3060,00');
  assert.equal(linkPagamento(REVEILLON.tag, com.sinal), 'https://pay.infinitepay.io/wecarehosting/3060,00');
  assert.equal(linkPagamento(REVEILLON.tag, com.total), 'https://pay.infinitepay.io/wecarehosting/10200,00');
  assert.equal(linkPagamento(REVEILLON.tag, cotarCheioAnterior({ single: 1, cri412: 1 }).sinal), 'https://pay.infinitepay.io/wecarehosting/3442,50');
});

test('Detox continua por noite e sem desconto: a conta antiga não muda', () => {
  const cot = cotar({
    linhas: [
      { pessoas: 1, precoPessoa: 1800, qtd: 0 },
      { pessoas: 2, precoPessoa: 1200, qtd: 1 },
      { pessoas: 3, precoPessoa: 1000, qtd: 0 },
    ],
    cri03: 0,
    cri412: 1,
    noites: 2,
    porNoite: true,
    descontoPct: 0,
    sinalPct: 30,
    totalBangalos: 13,
    maxHospedes: 26,
  });
  assert.equal(cot.total, 6000);
  assert.equal(cot.sinal, 1800);
  assert.equal(cot.pessoas, 3);
});

test('hora do servidor vem do header Date, sem cache; se falhar, vale o relógio local', async () => {
  let init;
  const ms = await horaDaOrigem('https://villaarapiuns.com.br', async (url, opts) => {
    init = opts;
    assert.equal(url, 'https://villaarapiuns.com.br');
    return new Response(null, { headers: { Date: 'Sat, 28 Nov 2026 15:00:00 GMT' } });
  });
  assert.equal(init.method, 'HEAD');
  assert.equal(init.cache, 'no-store');
  assert.equal(ms, Date.parse('Sat, 28 Nov 2026 15:00:00 GMT'));

  assert.equal(await horaDaOrigem('https://villaarapiuns.com.br', async () => { throw new Error('rede'); }), null);
  assert.equal(await horaDaOrigem('https://villaarapiuns.com.br', async () => new Response(null, { headers: {} })), null);
  assert.equal(await horaDaOrigem('https://villaarapiuns.com.br', async () => new Response(null, { headers: { Date: 'nao-e-data' } })), null);
  assert.equal(await horaDaOrigem('https://villaarapiuns.com.br', (_url, opts) => new Promise((_resolve, reject) => {
    opts?.signal?.addEventListener('abort', () => reject(new Error('abort')));
  }), 30), null);

  assert.equal(instanteEfetivo(1_700_000_000_000, 1), 1_700_000_000_000);
  assert.equal(instanteEfetivo(null, 42), 42);
});

test('textos da página e um código só', () => {
  assert.equal(TEXTO_PROMESSA, '5 noites de rio, floresta e silêncio para começar o ano.');
  assert.equal(TEXTO_CARTAO, 'Cartão de crédito em até 12x, pela InfinitePay.');
  assert.equal(
    TEXTO_PAGAMENTO_REVEILLON,
    'A reserva direta no site é com pagamento integral no cartão. Cartão de crédito em até 12x, pela InfinitePay. Sinal só para grupos grandes, pelo WhatsApp +55 11 96851-8330.',
  );
  const pt = JSON.parse(readFileSync('src/i18n/pt.json', 'utf8'));
  assert.equal(pt.reveillon.q11, 'Como funciona o pagamento?');
  assert.equal(pt.reveillon.a11, TEXTO_PAGAMENTO_REVEILLON);
  const traducoes = {
    en: 'paid in full by card',
    es: 'se paga íntegra con tarjeta',
    de: 'vollständig per Karte bezahlt',
    ja: '全額お支払い',
  };
  for (const [idioma, trecho] of Object.entries(traducoes)) {
    const dic = JSON.parse(readFileSync(`src/i18n/${idioma}.json`, 'utf8'));
    assert.equal(dic.reveillon.q11.length > 0, true, idioma);
    assert.match(dic.reveillon.a11, new RegExp(trecho), idioma);
    assert.match(dic.reveillon.a11, /\+55 11 96851-8330/, idioma);
    assert.doesNotMatch(dic.reveillon.a11, /30\s*%|R\$|7\.650|7650|5\.100|4\.250/, idioma);
  }
  const regras = {
    pt: /O Réveillon tem regra própria\. A reserva direta no site é com pagamento integral no cartão\. Cancelamento pedido até 13\/12\/2026: 50% de reembolso\. De 14\/12\/2026 em diante, ou no-show: sem reembolso\. A reserva pode ser transferida para outra pessoa sem custo\.$/,
    en: /New Year's Eve has its own rule\. A booking made on the site is paid in full by card\. A cancellation requested until 13 December 2026 is refunded at 50%\. From 14 December 2026, or no-show, there is no refund\. The booking can be transferred to another person at no charge\.$/,
    es: /El Fin de Año tiene una regla propia\. La reserva directa en el sitio se paga íntegra con tarjeta\. La cancelación pedida hasta el 13 de diciembre de 2026 se reembolsa al 50%\. A partir del 14 de diciembre de 2026, o si no se presenta, no hay devolución\. La reserva se puede transferir a otra persona sin costo\.$/,
    de: /Silvester hat eine eigene Regel\. Eine direkte Buchung auf der Website wird vollständig per Karte bezahlt\. Eine bis zum 13\. Dezember 2026 beantragte Stornierung wird zu 50 % erstattet\. Ab dem 14\. Dezember 2026 oder bei Nichterscheinen gibt es keine Rückerstattung\. Die Buchung kann kostenlos auf eine andere Person übertragen werden\.$/,
    ja: /年越しには別の規定があります。サイトでの直接予約は、カードで全額お支払いいただきます。2026年12月13日までのキャンセルは50%を返金いたします。2026年12月14日以降、またはご連絡なくお越しにならない場合は返金いたしません。ご予約は別の方へ無料で譲渡できます。$/,
  };
  for (const [idioma, regra] of Object.entries(regras)) {
    const dic = JSON.parse(readFileSync(`src/i18n/${idioma}.json`, 'utf8'));
    assert.match(dic.pacote.cancelaD, regra, idioma);
    assert.doesNotMatch(dic.pacote.cancelaD, /\d+\s*(pessoas|people|guests|Gäste|huéspedes|名)/, idioma);
  }
  assert.match(readFileSync('public/llms.txt', 'utf8'), /packages other than Réveillon, groups and the Post-New Year Detox\):\*\* 30% deposit holds the dates/);
  assert.equal(TEXTO_REFEICOES, 'Café da manhã, almoço e jantar incluídos.');
  assert.equal(TEXTO_PIX_CONFERE, 'A reserva só fica confirmada depois que a Villa conferir o pagamento.');
  assert.equal(TEXTO_ABRINDO, 'Abrindo o pagamento…');
  assert.match(TEXTO_GRUPO, /26 pessoas/);
  assert.equal(NOTA_CRIANCAS, 'Crianças de 4 a 12 anos pagam 50% do valor por pessoa do triplo. Até 3 anos não pagam.');
  assert.doesNotMatch(TEXTO_CARTAO, /sem juros/i);
  const proibidos = [/sem juros/i, /sem acréscimo/i, /sem acrescimo/i, /juros/i];
  const textos = [TEXTO_PROMESSA, TEXTO_CARTAO, TEXTO_PAGAMENTO_REVEILLON, TEXTO_REFEICOES, TEXTO_PIX_CONFERE, TEXTO_ABRINDO, TEXTO_GRUPO, NOTA_CRIANCAS, MSG_CODIGO_OK, MSG_CODIGO_INVALIDO, MSG_CODIGO_ENCERRADO];
  for (const texto of textos) for (const regra of proibidos) assert.doesNotMatch(texto, regra);
});

test('a página do Réveillon lê a tabela e não grava o preço com desconto', () => {
  const pagina = readFileSync('src/pages/pt/lp/pagar-reveillon.astro', 'utf8');
  const tabela = readFileSync('src/data/reveillon-tabela.ts', 'utf8');
  const checkout = readFileSync('src/components/CheckoutRapido.astro', 'utf8');
  assert.match(pagina, /REVEILLON\.ocupacoes/);
  assert.match(pagina, /tag=\{REVEILLON\.tag\}/);
  assert.match(pagina, /promocao/);
  assert.doesNotMatch(pagina, /9000|6000|5000|7650|5100|4250/);
  assert.match(tabela, /precoPessoa: 7650/);
  assert.match(tabela, /precoPessoa: 5100/);
  assert.match(tabela, /precoPessoa: 4250/);
  assert.match(tabela, /descontoPct: 15/);
  assert.doesNotMatch(checkout, /7650|5100|4250/);
  assert.match(checkout, /tag \?\? 'carlospecucci'/);
  assert.doesNotMatch(checkout, /Todas as refeições/);
  assert.match(checkout, /Café da manhã, almoço e jantar incluídos/);
  assert.doesNotMatch(pagina, /Vagas limitadas/);
  assert.match(pagina, /escassez=\{false\}/);
  const lpPrecos = readFileSync('src/components/LandingPacote.astro', 'utf8');
  assert.doesNotMatch(lpPrecos, /Vagas limitadas/);
  assert.match(lpPrecos, /A Villa tem \{p\.totalBangalos\} bangalôs\./);
  assert.doesNotMatch(readFileSync('src/pages/pt/lp/reveillon.astro', 'utf8'), /Vagas limitadas/);
  assert.doesNotMatch(readFileSync('src/pages/pt/lp/pagar-detox.astro', 'utf8'), /promocao|wecarehosting|Todas as refeições/);
});

test('pagar-reveillon não anuncia escassez e as duas páginas de pagamento não dizem todas as refeições', () => {
  const reveillon = readFileSync('src/pages/pt/lp/pagar-reveillon.astro', 'utf8');
  const detox = readFileSync('src/pages/pt/lp/pagar-detox.astro', 'utf8');
  const checkout = readFileSync('src/components/CheckoutRapido.astro', 'utf8');
  assert.doesNotMatch(reveillon, /Vagas limitadas/);
  assert.doesNotMatch(reveillon + detox + checkout, /Todas as refeições/);
  assert.match(checkout, /Café da manhã, almoço e jantar incluídos/);
  assert.match(checkout, /NOTA_CRIANCAS/);
});

test('bypass de data só existe no módulo de dev', () => {
  const dev = readFileSync('src/scripts/reveillon-simula-dev.ts', 'utf8');
  assert.match(dev, /va_simula/);
  const visitar = (dir) => {
    for (const nome of readdirSync(dir)) {
      const caminho = join(dir, nome);
      if (statSync(caminho).isDirectory()) {
        if (nome === 'node_modules' || nome === 'dist') continue;
        visitar(caminho);
        continue;
      }
      if (!/\.(astro|ts|mjs|js)$/.test(nome)) continue;
      if (caminho.endsWith('src/scripts/reveillon-simula-dev.ts') || caminho.endsWith('tests/reveillon-promo.test.mjs')) continue;
      const texto = readFileSync(caminho, 'utf8');
      assert.doesNotMatch(texto, /va_simula/, caminho);
    }
  };
  visitar('src');
  const checkout = readFileSync('src/components/CheckoutRapido.astro', 'utf8');
  const inicio = checkout.indexOf('if (import.meta.env.DEV)');
  const fimBloco = checkout.indexOf('return ms;', inicio);
  assert.ok(inicio > 0 && fimBloco > inicio);
  const bloco = checkout.slice(inicio, fimBloco);
  assert.match(bloco, /reveillon-simula-dev/);
  assert.doesNotMatch(checkout.slice(0, inicio) + checkout.slice(fimBloco), /reveillon-simula-dev/);
});

function listar(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const nome of readdirSync(dir)) {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) listar(caminho, acc);
    else acc.push(caminho);
  }
  return acc;
}

const FRASES = [
  /areia branca/i,
  /pôr do sol/i,
  /por do sol/i,
  /pé na areia/i,
  /pe na areia/i,
  /caribe/i,
  /perto de/i,
  /lancha/i,
  /barco/i,
  /sound healing/i,
  /\bcura\b/i,
  /pensão/i,
  /pensao/i,
  /half board/i,
  /todas as refeições incluídas/i,
];

test('build de produção não leva bypass nem link pronto com valor', { skip: !existsSync('dist') }, () => {
  const arquivos = listar('dist');
  const nomes = arquivos.map((f) => f.replaceAll('\\', '/'));
  assert.ok(!nomes.some((f) => /va_simula|reveillon-simula/.test(f)), nomes.filter((f) => /simula/.test(f)).join('\n'));
  const blobs = arquivos.filter((f) => /\.(html|js|mjs|css|map)$/.test(f)).map((f) => readFileSync(f, 'utf8'));
  const tudo = blobs.join('\n');
  assert.doesNotMatch(tudo, /va_simula/);
  assert.doesNotMatch(tudo, /reveillon-simula-dev/);
  assert.match(tudo, /click_reservar/);
  assert.match(tudo, /codigo_aplicado/);

  const html = readFileSync('dist/pt/lp/pagar-reveillon/index.html', 'utf8');
  assert.match(html, /data-tag="wecarehosting"/);
  assert.doesNotMatch(html, /carlospecucci/);
  assert.match(html, /data-promo="1"/);
  assert.match(html, /data-preco="7650"/);
  assert.match(html, /data-preco="5100"/);
  assert.match(html, /data-preco="4250"/);
  assert.doesNotMatch(html, /data-preco="9000"/);
  assert.doesNotMatch(html, /data-preco="6000"/);
  assert.doesNotMatch(html, /data-preco="5000"/);
  assert.doesNotMatch(html, /pay\.infinitepay\.io\/[a-z0-9]+\/\d/);
  assert.match(html, new RegExp(TEXTO_CARTAO.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(html, new RegExp(TEXTO_REFEICOES.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(html, /Pagar total/);
  assert.doesNotMatch(html, /data-pix-pagar/);
  assert.doesNotMatch(html, /escolha Pix/);
  assert.doesNotMatch(html, /Pix: fale no WhatsApp/);
  assert.doesNotMatch(html, /Já paguei/);
  assert.doesNotMatch(html, /comprovante/);
  assert.doesNotMatch(html, /Pré-reserva recebida/);
  assert.match(html, /Abrindo o pagamento/);
  assert.match(html, /28\/12 a 2\/1 · 5 noites/);
  assert.match(html, /50% do valor por pessoa do triplo/);
  assert.match(html, /Até 3 anos não pagam/);
  assert.doesNotMatch(html, /Vagas limitadas/);
  assert.doesNotMatch(html, /Todas as refeições/);
  assert.doesNotMatch(html, /Código promocional/);
  assert.doesNotMatch(html, /data-codigo/);
  assert.match(html, /Dúvidas\? WhatsApp \+55 11 96851-8330/);
  assert.match(html, /href="https:\/\/wa\.me\/5511968518330"/);
  assert.doesNotMatch(html, /wa\.me\/5511968518330\?/);
  for (const frase of FRASES) assert.doesNotMatch(html, frase, frase.toString());

  const lp = readFileSync('dist/pt/lp/reveillon/index.html', 'utf8');
  assert.match(lp, /R\$\s*7\.650/);
  assert.match(lp, /R\$\s*5\.100/);
  assert.match(lp, /R\$\s*4\.250/);
  assert.doesNotMatch(lp, /de R\$/);
  assert.match(lp, /Café da manhã, almoço e jantar incluídos/);
  assert.doesNotMatch(lp, /Todas as refeições/);
  assert.doesNotMatch(lp, /REVEILLON15/);
  assert.match(lp, /até 13\/12\/2026: 50% de reembolso/);
  assert.match(lp, /ou no-show: sem reembolso/);
  assert.doesNotMatch(lp, /28\/11/);
  assert.match(lp, /A reserva direta no site é com pagamento integral no cartão/);
  assert.match(lp, /Cartão de crédito em até 12x, pela InfinitePay\./);
  assert.match(lp, /Sinal só para grupos grandes, pelo WhatsApp/);
  assert.match(lp, /href="https:\/\/wa\.me\/5511968518330"/);
  assert.doesNotMatch(lp, /sinal de \d+%/);
  assert.doesNotMatch(lp, /quando o total é pago no checkout/);
  assert.match(html, /A reserva direta no site é com pagamento integral no cartão/);
  assert.match(html, /Sinal só para grupos grandes, pelo WhatsApp/);
  for (const [caminho, trecho] of [
    ['dist/pt/reveillon/index.html', 'pagamento integral no cartão'],
    ['dist/en/new-years-eve/index.html', 'paid in full by card'],
    ['dist/es/ano-nuevo/index.html', 'se paga íntegra con tarjeta'],
    ['dist/de/silvester/index.html', 'vollständig per Karte bezahlt'],
    ['dist/ja/new-year/index.html', '全額お支払い'],
  ]) {
    const pagina = readFileSync(caminho, 'utf8');
    assert.match(pagina, new RegExp(trecho), caminho);
    assert.match(pagina, /href="https:\/\/wa\.me\/5511968518330"/, caminho);
    assert.doesNotMatch(pagina, /30\s*%/, caminho);
  }
  assert.match(lp, /Reserve pelo link/);
  assert.match(lp, /utm_campaign=reveillon2026/);
  assert.match(lp, /utm_content=lp-hero/);
  assert.doesNotMatch(lp, /id="reservar"/);
  assert.doesNotMatch(lp, /carlospecucci/);

  const detox = readFileSync('dist/pt/lp/pagar-detox/index.html', 'utf8');
  assert.doesNotMatch(detox, /carlospecucci/);
  assert.doesNotMatch(detox, /wecarehosting/);
  assert.doesNotMatch(detox, /data-tag=/);
  assert.match(detox, /Café da manhã, almoço e jantar incluídos/);
  assert.doesNotMatch(detox, /Todas as refeições/);
  assert.doesNotMatch(detox, /data-promo="1"/);
  assert.doesNotMatch(detox, /data-preco=/);
  assert.doesNotMatch(detox, /Crianças de 4 a 12 anos pagam 50%/);

  const detoxLp = readFileSync('dist/pt/lp/detox-pos-reveillon/index.html', 'utf8');
  assert.doesNotMatch(detoxLp, /carlospecucci/);
  assert.doesNotMatch(detoxLp, /wecarehosting/);
  assert.doesNotMatch(detoxLp, /data-tag=/);
});
