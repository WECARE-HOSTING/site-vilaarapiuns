import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { linkPagamento } from '../src/data/reveillon-tabela.ts';
import {
  DETOX,
  MSG_DUVIDA,
  linkDetox,
  totalDetox,
} from '../src/data/detox-tabela.ts';

const base = { checkIn: '2027-01-01', checkOut: '2027-01-03', single: 0, duplo: 0, triplo: 0, cri03: 0, cri412: 0 };

test('1 single × 2 noites = 2.880', () => {
  const r = totalDetox({ ...base, single: 1 });
  assert.equal(r.ok, true);
  assert.equal(r.noites, 2);
  assert.equal(r.total, 2880);
  assert.equal(r.parteCriancas, 0);
});

test('1 duplo (2 adultos) × 2 noites = 3.840', () => {
  const r = totalDetox({ ...base, duplo: 1 });
  assert.equal(r.ok, true);
  assert.equal(r.pessoas, 2);
  assert.equal(r.total, 3840);
});

test('1 triplo (3 adultos) × 9 noites = 21.600', () => {
  const r = totalDetox({ ...base, checkOut: '2027-01-10', triplo: 1 });
  assert.equal(r.ok, true);
  assert.equal(r.noites, 9);
  assert.equal(r.total, 21600);
});

test('duplo com uma criança de 4 a 12 × 2 noites acrescenta 960', () => {
  const adulto = totalDetox({ ...base, duplo: 1 });
  const com = totalDetox({ ...base, duplo: 1, cri412: 1 });
  assert.equal(com.ok, true);
  assert.equal(com.parteCriancas, 960);
  assert.equal(com.total - adulto.total, 960);
  assert.equal(com.total, 4800);
});

test('criança até 3 anos acrescenta 0', () => {
  const adulto = totalDetox({ ...base, duplo: 1 });
  const com = totalDetox({ ...base, duplo: 1, cri03: 1 });
  assert.equal(com.ok, true);
  assert.equal(com.parteCriancas, 0);
  assert.equal(com.total, adulto.total);
  assert.equal(com.pessoas, 3);
});

test('com mais de uma ocupação, a metade da criança usa a diária mais baixa escolhida', () => {
  const r = totalDetox({ ...base, single: 1, duplo: 1, cri412: 1 });
  assert.equal(r.parteCriancas, 960);
  assert.equal(r.total, 1440 * 2 + 960 * 2 * 2 + 960);
});

test('rejeita 1 noite dentro da janela', () => {
  const r = totalDetox({ ...base, checkOut: '2027-01-02', duplo: 1 });
  assert.equal(r.ok, false);
  assert.equal(r.motivo, 'noites');
  assert.equal(r.total, 0);
});

test('rejeita datas fora de 1 a 10/1/2027', () => {
  const antes = totalDetox({ ...base, checkIn: '2026-12-31', checkOut: '2027-01-03', duplo: 1 });
  assert.equal(antes.ok, false);
  assert.equal(antes.motivo, 'datas');

  const depois = totalDetox({ ...base, checkIn: '2027-01-08', checkOut: '2027-01-11', duplo: 1 });
  assert.equal(depois.ok, false);
  assert.equal(depois.motivo, 'datas');

  const tarde = totalDetox({ ...base, checkIn: '2027-01-01', checkOut: '2027-01-11', triplo: 1 });
  assert.equal(tarde.ok, false);
  assert.equal(tarde.motivo, 'datas');
});

test('o link usa o mesmo formato do Réveillon e a conta wecarehosting', () => {
  assert.equal(DETOX.tag, 'wecarehosting');
  assert.notEqual(DETOX.tag, 'carlospecucci');
  const duasNoites = totalDetox({ ...base, duplo: 1 });
  assert.equal(linkDetox(duasNoites.total), 'https://pay.infinitepay.io/wecarehosting/3840,00');
  assert.equal(linkDetox(duasNoites.total), linkPagamento('wecarehosting', 3840));
  assert.equal(linkPagamento('wecarehosting', 1920), 'https://pay.infinitepay.io/wecarehosting/1920,00');
});

test('a tabela não publica 850 nem desconto', () => {
  const texto = readFileSync('src/data/detox-tabela.ts', 'utf8');
  assert.doesNotMatch(texto, /\b850\b/);
  assert.doesNotMatch(texto, /desconto|promocao|pix20|REVEILLON15/i);
  const pt = JSON.parse(readFileSync('src/i18n/pt.json', 'utf8'));
  assert.equal(pt.whatsapp.detox, MSG_DUVIDA);
  assert.doesNotMatch(pt.detox.b4D + pt.detox.a2 + MSG_DUVIDA, /\b850\b/);
  for (const idioma of ['en', 'es', 'de', 'ja']) {
    const dic = JSON.parse(readFileSync(`src/i18n/${idioma}.json`, 'utf8'));
    const bloco = dic.detox.b4T + dic.detox.b4D + dic.detox.b4M + dic.detox.a2;
    assert.doesNotMatch(bloco, /1\.440|1440|R\$\s*960|R\$\s*800|\d/);
    assert.match(bloco, /WhatsApp/);
    assert.doesNotMatch(bloco, /quote|proposta|Angebot|ご提案|per group|por grupo|je Gruppe|グループごと/i);
  }
  const llms = readFileSync('public/llms.txt', 'utf8');
  assert.match(llms, /Price on request via WhatsApp/);
  assert.match(llms, /The Portuguese checkout is at https:\/\/villaarapiuns\.com\.br\/pt\/lp\/pagar-detox\//);
  assert.doesNotMatch(llms, /The online checkout exists only in Portuguese/);
  assert.match(llms, /English, Spanish, German and Japanese book through WhatsApp/);
  assert.match(llms, /Other languages book through WhatsApp/);
  assert.match(llms, /The 30% retention rule for smaller packages does not apply to the Detox/);
  assert.match(llms, /Up to 30 days before check-in: 100% refund\. From 29 to 15 days before check-in: 50% refund\. With 14 days or less, or on a no-show: no refund/);
  assert.doesNotMatch(llms, /Post-New Year Detox\): 30% deposit/);
  assert.doesNotMatch(llms, /groups and the Post-New Year Detox/);
  assert.doesNotMatch(llms, /1\.440|1440|wecarehosting/);
});
