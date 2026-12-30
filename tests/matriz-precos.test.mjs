import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  bangalosMinimos,
  custosEstadia,
  faixaDaEstadia,
  faixaDaNoite,
  precoDaEstadia,
} from '../src/data/matriz-precos.ts';

function perto(atual, esperado) {
  assert.equal(atual, esperado);
}

test('custos de 2 hóspedes em 3 noites batem com a matriz', () => {
  const c = custosEstadia(2, 3);
  assert.equal(c.dias, 4);
  assert.equal(c.bangalos, 1);
  assert.equal(c.custoAlimentacao, 2400);
  assert.equal(c.custoCozinheira, 2000);
  assert.equal(c.custoAnfitriao, 1600);
  assert.equal(c.custoLimpeza, 350);
  assert.equal(c.custoPousada, 6350);
  assert.equal(c.custoTraslado, 3000);
});

test('bangalôs sobem com a ocupação dupla e o traslado sobe a cada 12 hóspedes', () => {
  assert.equal(bangalosMinimos(1), 1);
  assert.equal(bangalosMinimos(2), 1);
  assert.equal(bangalosMinimos(3), 2);
  assert.equal(custosEstadia(12, 3).custoTraslado, 3000);
  assert.equal(custosEstadia(13, 3).custoTraslado, 6000);
  assert.equal(custosEstadia(24, 3).custoTraslado, 6000);
  assert.equal(custosEstadia(25, 3).custoTraslado, 9000);
  assert.equal(custosEstadia(26, 3).custoTraslado, 9000);
});

const RESUMO_3 = [
  [1, 14050, 16157.5, 15455, 11642.86, 10300, 7357.14],
  [2, 16450, 18917.5, 18095, 13357.14, 12700, 9071.43],
  [3, 19550, 22482.5, 21505, 15571.43, 15800, 11285.71],
  [4, 21950, 25242.5, 24145, 17285.71, 18200, 13000],
  [5, 25050, 28807.5, 27555, 19500, 21300, 15214.29],
  [6, 27450, 31567.5, 30195, 21214.29, 23700, 16928.57],
  [7, 30550, 35132.5, 33605, 23428.57, 26800, 19142.86],
  [8, 32950, 37892.5, 36245, 25142.86, 29200, 20857.14],
  [9, 36050, 41457.5, 39655, 27357.14, 32300, 23071.43],
  [10, 38450, 44217.5, 42295, 29071.43, 34700, 24785.71],
  [11, 41550, 47782.5, 45705, 31285.71, 37800, 27000],
  [12, 43950, 50542.5, 48345, 33000, 40200, 28714.29],
  [13, 50800, 58420, 55880, 39500, 43300, 30928.57],
  [14, 53200, 61180, 58520, 41214.29, 45700, 32642.86],
  [15, 56300, 64745, 61930, 43428.57, 48800, 34857.14],
  [20, 69700, 80155, 76670, 53000, 62200, 44428.57],
  [26, 89950, 103442.5, 98945, 69071.43, 78700, 56214.29],
];

const RESUMO_5 = [
  [1, 18850, 21677.5, 20735, 15071.43, 15100, 10785.71],
  [2, 22450, 25817.5, 24695, 17642.86, 18700, 13357.14],
  [3, 26750, 30762.5, 29425, 20714.29, 23000, 16428.57],
  [4, 30350, 34902.5, 33385, 23285.71, 26600, 19000],
  [5, 34650, 39847.5, 38115, 26357.14, 30900, 22071.43],
  [6, 38250, 43987.5, 42075, 28928.57, 34500, 24642.86],
  [7, 42550, 48932.5, 46805, 32000, 38800, 27714.29],
  [8, 46150, 53072.5, 50765, 34571.43, 42400, 30285.71],
  [9, 50450, 58017.5, 55495, 37642.86, 46700, 33357.14],
  [10, 54050, 62157.5, 59455, 40214.29, 50300, 35928.57],
  [11, 58350, 67102.5, 64185, 43285.71, 54600, 39000],
  [12, 61950, 71242.5, 68145, 45857.14, 58200, 41571.43],
  [13, 70000, 80500, 77000, 53214.29, 62500, 44642.86],
  [14, 73600, 84640, 80960, 55785.71, 66100, 47214.29],
  [15, 77900, 89585, 85690, 58857.14, 70400, 50285.71],
  [20, 97300, 111895, 107030, 72714.29, 89800, 64142.86],
  [26, 124750, 143462.5, 137225, 93928.57, 113500, 81071.43],
];

function confereResumo(noites, linhas) {
  for (const [pax, padrao, superAlta, luaAlta, agressiva, padraoSem, agressivaSem] of linhas) {
    perto(precoDaEstadia(pax, noites, 'alta', true).total, padrao);
    perto(precoDaEstadia(pax, noites, 'super-alta', true).total, superAlta);
    perto(precoDaEstadia(pax, noites, 'lua-cheia-alta', true).total, luaAlta);
    perto(precoDaEstadia(pax, noites, 'baixa', true).total, agressiva);
    perto(precoDaEstadia(pax, noites, 'alta', false).total, padraoSem);
    perto(precoDaEstadia(pax, noites, 'baixa', false).total, agressivaSem);
    perto(precoDaEstadia(pax, noites, 'lua-cheia-baixa', true).total, padrao);
  }
}

test('tabela resumo oficial de 3 noites', () => {
  confereResumo(3, RESUMO_3);
  assert.equal(precoDaEstadia(2, 3, 'alta', true).total, 16450);
  assert.equal(precoDaEstadia(2, 3, 'alta', false).total, 12700);
  assert.equal(precoDaEstadia(2, 3, 'super-alta', true).total, 18917.5);
  assert.equal(precoDaEstadia(2, 3, 'lua-cheia-alta', true).total, 18095);
  assert.equal(precoDaEstadia(2, 3, 'baixa', true).total, 13357.14);
  assert.equal(precoDaEstadia(2, 3, 'baixa', false).total, 9071.43);
  assert.equal(precoDaEstadia(12, 3, 'alta', true).total, 43950);
  assert.equal(precoDaEstadia(13, 3, 'alta', true).total, 50800);
  assert.equal(precoDaEstadia(26, 3, 'alta', true).total, 89950);
});

test('tabela resumo oficial de 5 noites', () => {
  confereResumo(5, RESUMO_5);
  assert.equal(precoDaEstadia(2, 5, 'alta', true).total, 22450);
  assert.equal(precoDaEstadia(12, 5, 'alta', true).total, 61950);
  assert.equal(precoDaEstadia(13, 5, 'alta', true).total, 70000);
  assert.equal(precoDaEstadia(26, 5, 'alta', true).total, 124750);
});

test('faixas do calendário 2027 e precedência', () => {
  assert.equal(faixaDaNoite('2027-01-15'), 'alta');
  assert.equal(faixaDaNoite('2027-01-22'), 'lua-cheia-alta');
  assert.equal(faixaDaNoite('2027-02-07'), 'super-alta');
  assert.equal(faixaDaNoite('2027-02-20'), 'lua-cheia-baixa');
  assert.equal(faixaDaNoite('2027-03-10'), 'baixa');
  assert.equal(faixaDaNoite('2027-03-26'), 'super-alta');
  assert.equal(faixaDaNoite('2027-04-21'), 'lua-cheia-baixa');
  assert.equal(faixaDaNoite('2027-05-01'), 'alta');
  assert.equal(faixaDaNoite('2027-05-10'), 'baixa');
  assert.equal(faixaDaNoite('2027-05-27'), 'alta');
  assert.equal(faixaDaNoite('2027-05-28'), 'alta');
  assert.equal(faixaDaNoite('2027-05-29'), 'alta');
  assert.equal(faixaDaEstadia('2027-05-28', '2027-05-31'), 'alta');
  assert.equal(faixaDaNoite('2027-07-10'), 'alta');
  assert.equal(faixaDaNoite('2027-07-18'), 'lua-cheia-alta');
  assert.equal(faixaDaNoite('2027-09-15'), 'super-alta');
  assert.equal(faixaDaNoite('2027-12-10'), 'alta');
  assert.equal(faixaDaNoite('2027-12-13'), 'lua-cheia-alta');
  assert.equal(faixaDaNoite('2027-12-25'), 'super-alta');
  assert.equal(faixaDaNoite('2027-12-30'), 'super-alta');
  assert.equal(faixaDaNoite('2028-01-01'), 'super-alta');
  assert.equal(faixaDaNoite('2028-01-03'), null);

  assert.equal(faixaDaEstadia('2027-03-10', '2027-03-13'), 'baixa');
  assert.equal(faixaDaEstadia('2027-03-24', '2027-03-27'), 'super-alta');
  assert.equal(faixaDaEstadia('2027-07-16', '2027-07-19'), 'lua-cheia-alta');
  assert.equal(faixaDaEstadia('2027-09-14', '2027-09-17'), 'super-alta');
  assert.equal(faixaDaEstadia('2027-02-18', '2027-02-21'), 'lua-cheia-baixa');
  assert.equal(faixaDaEstadia('2027-04-20', '2027-04-23'), 'lua-cheia-baixa');
});
