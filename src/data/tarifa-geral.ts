/**
 * Calendário geral de reservas, em português, em /pt/reservar-datas/.
 *
 * A semana 28/12–09/01 de qualquer ano vai para o WhatsApp, menos a
 * temporada 2026/27: nela o Detox (02–09/01/2027) usa a tabela, a noite
 * de 31/12/2026 tem preço no helper, e 28–30/12/2026 e 01/01/2027 vão
 * para o WhatsApp. Trocar um `null` em PRECO_NOITE_REVEILLON por um
 * número abre aquela noite. Com 2 noites no mínimo do Detox, 31/12/2026
 * ainda vem junto de 30/12 ou 01/01.
 *
 * Datas comuns de 2027 usam a matriz oficial congelada em 29/12/2026.
 * 3 e 5 noites são as durações de referência. A cotação automática vale
 * a partir de 3 noites, de 1 a 26 hóspedes. Estadia de 1 ou 2 noites,
 * o Réveillon 2027/28 e datas de 2028 seguem no WhatsApp, sem total automático.
 *
 * O checkout do Detox em /pt/lp/pagar-detox/ não muda.
 * Criança fora do Detox não entra na conta: a estadia vai para o WhatsApp.
 * Enquanto CANCELAMENTO_GERAL for null, a data comum mostra o total e
 * não gera link de cartão.
 */
import { noiteSobConsulta } from '@/data/datas-sob-consulta';
import { DETOX, TEXTO_CANCELAMENTO, totalDetox } from '@/data/detox-tabela';
import {
  DATA_MAX_CALENDARIO,
  MIN_NOITES_COTACAO,
  bangalosDaEstadia,
  faixaDaEstadia,
  noiteCobertaPelaModulacao2027,
  precoDaEstadia,
  rotuloFaixa,
  type FaixaTemporada,
} from '@/data/matriz-precos';
import { REVEILLON, linkPagamento } from '@/data/reveillon-tabela';
import { SITE, whatsappUrl } from '@/data/site';

export const PRECO_PUBLICO_LIBERADO = true;

/** Por adulto, na noite de 31/12/2026. A ocupação não muda este valor. */
export const NOITE_ANO_NOVO_PP = 3000;
export const NOITE_ANO_NOVO = '2026-12-31';

/**
 * Valor por adulto na semana 28/12–01/01.
 * A chave é a data em que a noite começa. `null` não vende sozinho.
 */
export const PRECO_NOITE_REVEILLON: Readonly<Record<string, number | null>> = {
  '2026-12-28': null,
  '2026-12-29': null,
  '2026-12-30': null,
  [NOITE_ANO_NOVO]: NOITE_ANO_NOVO_PP,
  '2027-01-01': null,
};

/** Noites do Detox neste calendário. 01/01 fica de fora: está em PRECO_NOITE_REVEILLON. */
export const DETOX_NOITE_DE = '2027-01-02';
export const DETOX_NOITE_ATE = '2027-01-09';

export const MIN_NOITES = MIN_NOITES_COTACAO;
export const MIN_NOITES_DETOX = 2;
/** Último dia selecionável no calendário. 2028 segue no WhatsApp, sem total automático. */
export const DATA_LIMITE_CALENDARIO = DATA_MAX_CALENDARIO;
export const TOTAL_BANGALOS = SITE.capacity.cabins;
export const MAX_HOSPEDES = SITE.capacity.maxGuests;
/** Mesma conta do Réveillon e do Detox. O identificador só entra no link. */
export const CONTA_INFINITEPAY = REVEILLON.tag;

export const PACOTE_REVEILLON_HREF = '/pt/lp/pagar-reveillon/';
export const LINK_PACOTE_ROTULO = 'Pacote fechado de 5 noites, de 28/12 a 2/1';

export const TEXTO_CARTAO = 'Cartão de crédito em até 12x, pela InfinitePay.';
export const TEXTO_PAGAMENTO = 'A reserva direta no site é com pagamento integral no cartão. Sinal só para grupos grandes, pelo WhatsApp +55 11 96851-8330.';
export const NOTA_DETOX = 'Vivência de bem-estar, não é tratamento.';
export const TEXTO_FORA = 'Voo e passeios não estão incluídos. O traslado fluvial, quando entra na cotação, é operado por operador fluvial local independente.';
export const TEXTO_REFEICOES_GERAL = 'Café da manhã, almoço e jantar incluídos.';
export const TEXTO_ABRINDO = 'Abrindo o pagamento…';
export const TEXTO_HOSPEDAGEM = 'Hospedagem em bangalô, com café da manhã, almoço e jantar';
export const TEXTO_TRASLADO = 'Traslado fluvial Alter do Chão ↔ Villa, ida e volta, operado por operador fluvial local independente';
export const TEXTO_TARIFA = '3 e 5 noites são as durações de referência, de 1 a 26 hóspedes, em ocupação dupla. A cotação automática vale a partir de 3 noites. Bangalô com café da manhã, almoço e jantar. A opção padrão inclui o traslado fluvial Alter do Chão ↔ Villa, ida e volta, operado por operador fluvial local independente.';
export const TEXTO_BASE = 'O valor muda com o número de hóspedes, as noites e a faixa de temporada de 2027. Capacidade: 13 bangalôs e até 26 hóspedes.';
export const TEXTO_COM_TRASLADO = 'Com traslado Alter do Chão ↔ Villa';
export const TEXTO_SEM_TRASLADO = 'Sem traslado — já tenho como chegar';
export const TEXTO_PROPOSTA_AVISO = 'Cotação sujeita à confirmação de disponibilidade no WhatsApp.';
export const TEXTO_PDF = 'Baixar / imprimir proposta em PDF';

/** Enquanto for null, a data comum mostra o total e segue no WhatsApp. */
export const CANCELAMENTO_GERAL: string | null = null;
export const NOTA_CANCELAMENTO_WHATSAPP = 'As condições de cancelamento são confirmadas pelo WhatsApp antes do pagamento.';

export const MAX_POR_BANGALO = 3;

export const MSG_DATAS = 'Escolha o check-in e o check-out.';
export const MSG_NOITES = '3 e 5 noites são as durações de referência. A cotação automática vale a partir de 3 noites. Estadias de 1 ou 2 noites seguem sob consulta no WhatsApp.';
export const MSG_NOITES_DETOX = 'A estadia mínima é de 2 noites.';
export const MSG_VAZIO = 'Informe o número de hóspedes.';
export const MSG_VAZIO_DETOX = 'Escolha ao menos um bangalô.';
export const MSG_PASSADO = 'O check-in precisa ser a partir de hoje.';
export const MSG_CONSULTA = 'Para estas datas, confirme a disponibilidade pelo WhatsApp.';
export const MSG_COMBINACAO = 'Para esta combinação, fale com a gente no WhatsApp.';
export const MSG_LIMITE = 'Para datas em 2028, confirme a disponibilidade e o valor pelo WhatsApp.';
export const MSG_DUVIDA = 'Olá! Tenho uma dúvida sobre reservar datas na Villa Arapiuns.';

export type ClasseNoite = 'sem-preco' | 'flat' | 'detox' | 'geral';
export type Familia = 'flat' | 'detox' | 'geral';
export type MotivoDatas =
  | 'ok'
  | 'datas'
  | 'noites'
  | 'vazio'
  | 'capacidade'
  | 'passado'
  | 'consulta'
  | 'lotacao'
  | 'sem-preco'
  | 'criancas'
  | 'mistura'
  | 'oculto'
  | 'limite';
export type DestinoDatas = 'infinitepay' | 'whatsapp' | 'nenhum';

export interface PedidoDatas {
  checkIn: string;
  checkOut: string;
  hospedes?: number;
  bangalos?: number;
  comTraslado?: boolean;
  single?: number;
  duplo?: number;
  triplo?: number;
  cri03?: number;
  cri412?: number;
}

export interface OpcoesCotacao {
  /** Quando omitido, vale PRECO_PUBLICO_LIBERADO. O teste usa isto para o caminho fechado. */
  precoPublicoLiberado?: boolean;
  /** YYYY-MM-DD em America/Sao_Paulo. Quando omitido, vale o dia de hoje nesse fuso. */
  hoje?: string;
  /** Quando omitido, vale CANCELAMENTO_GERAL. Texto liga o cartão na data comum. */
  cancelamentoGeral?: string | null;
}

export interface ResultadoDatas {
  ok: boolean;
  motivo: MotivoDatas;
  destino: DestinoDatas;
  familia: Familia | null;
  total: number | null;
  noites: number;
  pessoas: number;
  adultos: number;
  bangalos: number;
  mostraPacoteReveillon: boolean;
  linkPagamento: string | null;
  linkWhatsapp: string | null;
  /** Conta em texto, ao lado do total. */
  conta: string | null;
  /** Texto de cancelamento acima do botão. Null na data comum enquanto a regra não existe. */
  textoCancelamento: string | null;
  /** Nota no lugar da regra, quando a data comum ainda não fecha no cartão. */
  notaCancelamento: string | null;
  faixa: FaixaTemporada | null;
  faixaRotulo: string | null;
  comTraslado: boolean;
  hospedagem: number | null;
  traslado: number | null;
  porPessoaNoite: number | null;
}

const DIA = 864e5;

function instante(iso: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const ms = Date.parse(`${iso}T00:00:00Z`);
  if (Number.isNaN(ms)) return null;
  if (new Date(ms).toISOString().slice(0, 10) !== iso) return null;
  return ms;
}

export function isoMais(iso: string, dias: number): string {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + dias * DIA).toISOString().slice(0, 10);
}

export function noitesEntre(checkIn: string, checkOut: string): number | null {
  const a = instante(checkIn);
  const b = instante(checkOut);
  if (a === null || b === null) return null;
  return Math.round((b - a) / DIA);
}

export function noitesDaEstadia(checkIn: string, checkOut: string): string[] | null {
  const n = noitesEntre(checkIn, checkOut);
  if (n === null || n <= 0) return null;
  return Array.from({ length: n }, (_, i) => isoMais(checkIn, i));
}

/** 28/12 a 09/01, em qualquer ano. O check-out em 10/01 não entra. */
export function noiteVirada(iso: string): boolean {
  const mes = iso.slice(5, 7);
  const dia = iso.slice(8, 10);
  return (mes === '12' && dia >= '28') || (mes === '01' && dia <= '09');
}

const TEMPORADA_DE = '2026-12-28';
const TEMPORADA_ATE = '2027-01-09';

export function classeNoite(iso: string): ClasseNoite {
  if (Object.prototype.hasOwnProperty.call(PRECO_NOITE_REVEILLON, iso)) {
    return PRECO_NOITE_REVEILLON[iso] === null ? 'sem-preco' : 'flat';
  }
  if (iso >= DETOX_NOITE_DE && iso <= DETOX_NOITE_ATE) return 'detox';
  if (iso >= '2027-12-28' && iso < '2028-01-02') return 'geral';
  if (noiteVirada(iso) && (iso < TEMPORADA_DE || iso > TEMPORADA_ATE)) return 'sem-preco';
  return 'geral';
}

/** Dia civil em America/Sao_Paulo, YYYY-MM-DD. */
export function hojeEmSaoPaulo(agora: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(agora);
}

export function reais(n: number): string {
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/** Uma noite de 31/12 para N adultos. Não soma a limpeza e não exige 2 noites. */
export function precoNoiteAnoNovo(adultos: number): number {
  return NOITE_ANO_NOVO_PP * Math.max(Math.floor(Number(adultos) || 0), 0);
}

function inteiro(n: number | undefined): number {
  return Math.max(Math.floor(Number(n) || 0), 0);
}

function dataBr(iso: string): string {
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}

function contagem(n: number, um: string, varios: string): string {
  return `${n} ${n === 1 ? um : varios}`;
}

export function mensagemReserva(
  pedido: PedidoDatas,
  adultos: number,
  total: number | null = null,
  extra: { noites?: number; comTraslado?: boolean; faixaRotulo?: string | null } = {},
): string {
  const single = inteiro(pedido.single);
  const duplo = inteiro(pedido.duplo);
  const triplo = inteiro(pedido.triplo);
  const cri03 = inteiro(pedido.cri03);
  const cri412 = inteiro(pedido.cri412);
  const bangalosOcupacao = [
    single ? contagem(single, 'bangalô single', 'bangalôs single') : '',
    duplo ? contagem(duplo, 'bangalô duplo', 'bangalôs duplo') : '',
    triplo ? contagem(triplo, 'bangalô triplo', 'bangalôs triplo') : '',
  ].filter(Boolean).join(', ');
  const hospedes = inteiro(pedido.hospedes) || adultos;
  const bangalosGerais = inteiro(pedido.bangalos) || bangalosDaEstadia(hospedes, pedido.bangalos);
  const traslado = pedido.comTraslado === false ? 'sem traslado' : 'com traslado fluvial operado por operador fluvial local independente';
  const usaOcupacao = Boolean(bangalosOcupacao) && !pedido.hospedes;
  return [
    'Olá! Quero reservar na Villa Arapiuns.',
    `Check-in ${dataBr(pedido.checkIn)}, check-out ${dataBr(pedido.checkOut)}.`,
    extra.noites ? `${contagem(extra.noites, 'noite', 'noites')}.` : '',
    usaOcupacao ? `${bangalosOcupacao}.` : `${contagem(hospedes, 'hóspede', 'hóspedes')}, ${contagem(bangalosGerais, 'bangalô', 'bangalôs')}.`,
    usaOcupacao
      ? `${contagem(adultos, 'adulto', 'adultos')}, ${contagem(cri03, 'criança de 0 a 3 anos', 'crianças de 0 a 3 anos')}, ${contagem(cri412, 'criança de 4 a 12 anos', 'crianças de 4 a 12 anos')}.`
      : `${traslado}.`,
    extra.faixaRotulo ? `Faixa: ${extra.faixaRotulo}.` : '',
    total !== null ? `Total ${reais(total)}.` : '',
  ].filter(Boolean).join(' ');
}

function rotulo(n: number, um: string, varios: string): string {
  return `${n} ${n === 1 ? um : varios}`;
}

function contaGeral(preco: ReturnType<typeof precoDaEstadia>): string {
  const partes = [`${TEXTO_HOSPEDAGEM}: ${reais(preco.hospedagem)}`];
  if (preco.comTraslado) partes.push(`${TEXTO_TRASLADO}: ${reais(preco.traslado)}`);
  return `${partes.join(' · ')} · ${rotuloFaixa(preco.faixa)} · total ${reais(preco.total)}`;
}

function contaDetox(pedido: PedidoDatas, noites: number, total: number): string {
  const linhas = [
    { qtd: inteiro(pedido.single), pessoas: 1, preco: DETOX.ocupacoes[0].precoPessoa },
    { qtd: inteiro(pedido.duplo), pessoas: 2, preco: DETOX.ocupacoes[1].precoPessoa },
    { qtd: inteiro(pedido.triplo), pessoas: 3, preco: DETOX.ocupacoes[2].precoPessoa },
  ].filter((linha) => linha.qtd > 0);
  const partes = linhas.map((linha) => {
    const adultos = linha.qtd * linha.pessoas;
    const diaria = linha.preco.toLocaleString('pt-BR');
    return `R$ ${diaria} × ${rotulo(adultos, 'adulto', 'adultos')} × ${rotulo(noites, 'noite', 'noites')}`;
  });
  const cri412 = inteiro(pedido.cri412);
  if (cri412 && linhas.length) {
    const base = Math.min(...linhas.map((linha) => linha.preco));
    partes.push(`50% de R$ ${base.toLocaleString('pt-BR')} × ${rotulo(cri412, 'criança', 'crianças')} × ${rotulo(noites, 'noite', 'noites')}`);
  }
  return `${partes.join(' + ')} = ${reais(total)}`;
}

function base(parcial: Partial<ResultadoDatas>): ResultadoDatas {
  return {
    ok: false,
    motivo: 'datas',
    destino: 'nenhum',
    familia: null,
    total: null,
    noites: 0,
    pessoas: 0,
    adultos: 0,
    bangalos: 0,
    mostraPacoteReveillon: false,
    linkPagamento: null,
    linkWhatsapp: null,
    conta: null,
    textoCancelamento: null,
    notaCancelamento: null,
    faixa: null,
    faixaRotulo: null,
    comTraslado: true,
    hospedagem: null,
    traslado: null,
    porPessoaNoite: null,
    ...parcial,
  };
}

function pago(parcial: ResultadoDatas, total: number): ResultadoDatas {
  return {
    ...parcial,
    ok: total > 0,
    motivo: total > 0 ? 'ok' : 'vazio',
    destino: total > 0 ? 'infinitepay' : 'nenhum',
    total: total > 0 ? total : null,
    linkPagamento: total > 0 ? linkPagamento(CONTA_INFINITEPAY, total) : null,
    linkWhatsapp: null,
  };
}

function paxDoPedido(pedido: PedidoDatas): number {
  if (pedido.hospedes !== undefined) return inteiro(pedido.hospedes);
  return inteiro(pedido.single) + inteiro(pedido.duplo) * 2 + inteiro(pedido.triplo) * 3;
}

/**
 * Total da estadia, WhatsApp, ou bloqueio. O link de cartão, quando existe,
 * leva o total. Data comum sem regra de cancelamento mostra o total e não gera link.
 */
export function cotarDatas(pedido: PedidoDatas, opcoes: OpcoesCotacao = {}): ResultadoDatas {
  const liberado = opcoes.precoPublicoLiberado ?? PRECO_PUBLICO_LIBERADO;
  const hoje = opcoes.hoje ?? hojeEmSaoPaulo();
  const cancelamentoGeral = opcoes.cancelamentoGeral === undefined ? CANCELAMENTO_GERAL : opcoes.cancelamentoGeral;
  const lista = noitesDaEstadia(pedido.checkIn, pedido.checkOut);
  if (!lista) return base({});

  const noites = lista.length;
  const mostraPacoteReveillon = lista.some((iso) => Object.prototype.hasOwnProperty.call(PRECO_NOITE_REVEILLON, iso));
  const comTraslado = pedido.comTraslado !== false;
  if (pedido.checkIn < hoje) return base({ noites, mostraPacoteReveillon, motivo: 'passado', comTraslado });
  if (pedido.checkIn > DATA_LIMITE_CALENDARIO || pedido.checkOut > isoMais(DATA_LIMITE_CALENDARIO, 1)) {
    return base({ noites, mostraPacoteReveillon, motivo: 'limite', destino: 'whatsapp', comTraslado });
  }

  const cri03 = inteiro(pedido.cri03);
  const cri412 = inteiro(pedido.cri412);
  const classes = new Set(lista.map(classeNoite));
  const familiasPrevias = [...classes].filter((c): c is Familia => c !== 'sem-preco');
  const soDetox = familiasPrevias.length === 1 && familiasPrevias[0] === 'detox' && !classes.has('sem-preco');

  const single = inteiro(pedido.single);
  const duplo = inteiro(pedido.duplo);
  const triplo = inteiro(pedido.triplo);
  const bangalosDetox = single + duplo + triplo;
  const adultosDetox = single + duplo * 2 + triplo * 3;
  const pax = soDetox ? adultosDetox + cri03 + cri412 : paxDoPedido(pedido);
  const bangalos = soDetox ? bangalosDetox : bangalosDaEstadia(pax, pedido.bangalos);
  const adultos = soDetox ? adultosDetox : pax;
  const pessoas = soDetox ? adultosDetox + cri03 + cri412 : pax + cri03 + cri412;
  const gente = { noites, pessoas, adultos, bangalos, mostraPacoteReveillon, comTraslado };

  if (soDetox) {
    if (noites < MIN_NOITES_DETOX) return base({ ...gente, motivo: 'noites' });
    if (bangalos === 0) return base({ ...gente, motivo: 'vazio' });
  } else {
    if (pax === 0) return base({ ...gente, motivo: 'vazio' });
  }

  if (bangalos > TOTAL_BANGALOS || pessoas > MAX_HOSPEDES) {
    return base({ ...gente, motivo: 'capacidade' });
  }

  const faixa = soDetox ? null : faixaDaEstadia(pedido.checkIn, pedido.checkOut);
  const faixaRotulo = faixa ? rotuloFaixa(faixa) : null;

  const whats = (motivo: MotivoDatas, familia: Familia | null = null, total: number | null = null, conta: string | null = null): ResultadoDatas => base({
    ...gente,
    ok: motivo === 'ok',
    motivo,
    familia,
    total,
    destino: 'whatsapp',
    conta,
    faixa,
    faixaRotulo,
    linkWhatsapp: whatsappUrl(mensagemReserva(pedido, adultos, total, { noites, comTraslado, faixaRotulo })),
    notaCancelamento: total !== null && familia === 'geral' && !cancelamentoGeral ? NOTA_CANCELAMENTO_WHATSAPP : null,
  });

  if (lista.some(noiteSobConsulta)) return whats('consulta');
  if (lista.some((iso) => iso >= '2027-12-28' && iso < '2028-01-02')) return whats('consulta');

  if (classes.has('sem-preco')) return whats('sem-preco');

  const familias = [...classes].filter((c): c is Familia => c !== 'sem-preco');
  if (familias.length !== 1) return whats('mistura');
  const familia = familias[0];

  if (familia === 'detox') {
    if (pessoas > MAX_POR_BANGALO * bangalos) return whats('lotacao');
    const tabela = totalDetox({
      checkIn: pedido.checkIn,
      checkOut: pedido.checkOut,
      single,
      duplo,
      triplo,
      cri03,
      cri412,
    });
    if (!tabela.ok) {
      const motivo: MotivoDatas = tabela.motivo === 'capacidade' ? 'capacidade' : tabela.motivo === 'noites' ? 'noites' : 'datas';
      return base({ ...gente, motivo, familia: 'detox' });
    }
    return pago(base({
      ...gente,
      familia: 'detox',
      conta: contaDetox(pedido, noites, tabela.total),
      textoCancelamento: TEXTO_CANCELAMENTO,
    }), tabela.total);
  }

  if (familia === 'flat') {
    if (noites < MIN_NOITES_DETOX) return base({ ...gente, motivo: 'noites' });
    const totalFlat = lista.reduce((soma, iso) => soma + (PRECO_NOITE_REVEILLON[iso] as number) * adultos, 0);
    return pago(base({ ...gente, familia: 'flat' }), totalFlat);
  }

  if (cri03 > 0 || cri412 > 0) return whats('criancas', familia);
  if (!liberado) return whats('oculto', 'geral');

  const cobreModulacao = lista.every(noiteCobertaPelaModulacao2027);
  if (!cobreModulacao || !faixa) {
    return whats('limite', 'geral');
  }

  if (noites < MIN_NOITES) return whats('noites', 'geral'); // 3 e 5 noites são as durações de referência; cotação automática a partir de 3 noites.

  const pedidoGeral = { ...pedido, hospedes: pax, bangalos, comTraslado };
  const preco = precoDaEstadia(pax, noites, faixa, comTraslado, bangalos);
  const conta = contaGeral(preco);
  if (!cancelamentoGeral) {
    return {
      ...whats('ok', 'geral', preco.total, conta),
      hospedagem: preco.hospedagem,
      traslado: preco.comTraslado ? preco.traslado : 0,
      porPessoaNoite: preco.porPessoaNoite,
      linkWhatsapp: whatsappUrl(mensagemReserva(pedidoGeral, adultos, preco.total, { noites, comTraslado, faixaRotulo })),
    };
  }
  return pago(base({
    ...gente,
    familia: 'geral',
    faixa,
    faixaRotulo,
    hospedagem: preco.hospedagem,
    traslado: preco.comTraslado ? preco.traslado : 0,
    porPessoaNoite: preco.porPessoaNoite,
    conta,
    textoCancelamento: cancelamentoGeral,
  }), preco.total);
}

export const OCUPACOES_DETOX = DETOX.ocupacoes;
