/**
 * Calendário geral de reservas, em português, em /pt/reservar-datas/.
 *
 * A semana 28/12–09/01 de qualquer ano vai para o WhatsApp, menos a
 * temporada 2026/27: nela o Detox (02–09/01/2027) usa a tabela, a noite
 * de 31/12/2026 tem preço no helper, e 28–30/12/2026 e 01/01/2027 vão
 * para o WhatsApp. Trocar um `null` em PRECO_NOITE_REVEILLON por um
 * número abre aquela noite. Com 2 noites no mínimo, 31/12/2026 ainda
 * vem junto de 30/12 ou 01/01.
 *
 * O checkout do Detox em /pt/lp/pagar-detox/ não muda.
 * Criança fora do Detox não entra na conta: a estadia vai para o WhatsApp.
 * Enquanto CANCELAMENTO_GERAL for null, a data comum mostra o total e
 * não gera link de cartão.
 */
import { noiteSobConsulta } from '@/data/datas-sob-consulta';
import { DETOX, TEXTO_CANCELAMENTO, totalDetox } from '@/data/detox-tabela';
import { REVEILLON, linkPagamento } from '@/data/reveillon-tabela';
import { SITE, whatsappUrl } from '@/data/site';

export const PRECO_PUBLICO_LIBERADO = true;
export const DIARIA_GERAL_PP = 850;
export const LIMPEZA_ESTADIA = 350;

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

export const MIN_NOITES = 2;
/** Check-out neste dia ainda tem preço. O dia seguinte, ou um check-in a partir daqui, vai para o WhatsApp. */
export const DATA_LIMITE_RESERVA = '2027-05-01';
export const TOTAL_BANGALOS = SITE.capacity.cabins;
export const MAX_HOSPEDES = SITE.capacity.maxGuests;
/** Mesma conta do Réveillon e do Detox. O identificador só entra no link. */
export const CONTA_INFINITEPAY = REVEILLON.tag;

export const PACOTE_REVEILLON_HREF = '/pt/lp/pagar-reveillon/';
export const LINK_PACOTE_ROTULO = 'Pacote fechado de 5 noites, de 28/12 a 2/1';

export const TEXTO_CARTAO = 'Cartão de crédito em até 12x, pela InfinitePay.';
export const TEXTO_PAGAMENTO = 'A reserva direta no site é com pagamento integral no cartão. Sinal só para grupos grandes, pelo WhatsApp +55 11 96851-8330.';
export const NOTA_DETOX = 'Vivência de bem-estar, não é tratamento.';
export const TEXTO_FORA = 'Voo, transporte até a Villa e passeios não estão incluídos.';
export const TEXTO_REFEICOES_GERAL = 'Café da manhã, almoço e jantar incluídos.';
export const TEXTO_ABRINDO = 'Abrindo o pagamento…';
export const TEXTO_LIMPEZA = 'Limpeza da estadia';
export const TEXTO_TARIFA = 'R$ 850 por pessoa por noite, com bangalô e café da manhã, almoço e jantar incluídos, mais R$ 350 de limpeza por estadia';
export const TEXTO_BASE = 'Por pessoa, por noite; até 3 pessoas por bangalô. No single, 1 pessoa paga R$ 850 por noite.';

/** Enquanto for null, a data comum mostra o total e segue no WhatsApp. */
export const CANCELAMENTO_GERAL: string | null = null;
export const NOTA_CANCELAMENTO_WHATSAPP = 'As condições de cancelamento são confirmadas pelo WhatsApp antes do pagamento.';

export const MAX_POR_BANGALO = 3;
export const GRUPO_WHATSAPP = 10;

export const MSG_DATAS = 'Escolha o check-in e o check-out.';
export const MSG_NOITES = 'A estadia mínima é de 2 noites.';
export const MSG_VAZIO = 'Escolha ao menos um bangalô.';
export const MSG_PASSADO = 'O check-in precisa ser a partir de hoje.';
export const MSG_CONSULTA = 'Para estas datas, confirme a disponibilidade pelo WhatsApp.';
export const MSG_COMBINACAO = 'Para esta combinação, fale com a gente no WhatsApp.';
export const MSG_LIMITE = 'Para datas a partir de maio de 2027, fale com a gente no WhatsApp.';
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
  if (noiteVirada(iso) && (iso < TEMPORADA_DE || iso > TEMPORADA_ATE)) return 'sem-preco';
  if (Object.prototype.hasOwnProperty.call(PRECO_NOITE_REVEILLON, iso)) {
    return PRECO_NOITE_REVEILLON[iso] === null ? 'sem-preco' : 'flat';
  }
  if (iso >= DETOX_NOITE_DE && iso <= DETOX_NOITE_ATE) return 'detox';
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

export function mensagemReserva(pedido: PedidoDatas, adultos: number, total: number | null = null): string {
  const single = inteiro(pedido.single);
  const duplo = inteiro(pedido.duplo);
  const triplo = inteiro(pedido.triplo);
  const cri03 = inteiro(pedido.cri03);
  const cri412 = inteiro(pedido.cri412);
  const bangalos = [
    single ? contagem(single, 'bangalô single', 'bangalôs single') : '',
    duplo ? contagem(duplo, 'bangalô duplo', 'bangalôs duplo') : '',
    triplo ? contagem(triplo, 'bangalô triplo', 'bangalôs triplo') : '',
  ].filter(Boolean).join(', ');
  return [
    'Olá! Quero reservar na Villa Arapiuns.',
    `Check-in ${dataBr(pedido.checkIn)}, check-out ${dataBr(pedido.checkOut)}.`,
    bangalos ? `${bangalos}.` : '',
    `${contagem(adultos, 'adulto', 'adultos')}, ${contagem(cri03, 'criança de 0 a 3 anos', 'crianças de 0 a 3 anos')}, ${contagem(cri412, 'criança de 4 a 12 anos', 'crianças de 4 a 12 anos')}.`,
    total !== null ? `Total ${reais(total)}.` : '',
  ].filter(Boolean).join(' ');
}

function rotulo(n: number, um: string, varios: string): string {
  return `${n} ${n === 1 ? um : varios}`;
}

function contaGeral(adultos: number, noites: number, total: number): string {
  return `R$ ${DIARIA_GERAL_PP} × ${rotulo(adultos, 'adulto', 'adultos')} × ${rotulo(noites, 'noite', 'noites')} + R$ ${LIMPEZA_ESTADIA} de limpeza = ${reais(total)}`;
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
  if (pedido.checkOut > DATA_LIMITE_RESERVA || pedido.checkIn >= DATA_LIMITE_RESERVA) {
    const adultosLimite = inteiro(pedido.single) + inteiro(pedido.duplo) * 2 + inteiro(pedido.triplo) * 3;
    return base({
      noites,
      mostraPacoteReveillon,
      adultos: adultosLimite,
      motivo: 'limite',
      destino: 'whatsapp',
      total: null,
      conta: null,
      linkWhatsapp: whatsappUrl(mensagemReserva(pedido, adultosLimite, null)),
    });
  }
  if (noites < MIN_NOITES) return base({ noites, mostraPacoteReveillon, motivo: 'noites' });
  if (pedido.checkIn < hoje) return base({ noites, mostraPacoteReveillon, motivo: 'passado' });

  const single = inteiro(pedido.single);
  const duplo = inteiro(pedido.duplo);
  const triplo = inteiro(pedido.triplo);
  const cri03 = inteiro(pedido.cri03);
  const cri412 = inteiro(pedido.cri412);
  const bangalos = single + duplo + triplo;
  const adultos = single + duplo * 2 + triplo * 3;
  const pessoas = adultos + cri03 + cri412;
  const gente = { noites, pessoas, adultos, bangalos, mostraPacoteReveillon };

  if (bangalos === 0) return base({ ...gente, motivo: 'vazio' });
  if (bangalos > TOTAL_BANGALOS || pessoas > MAX_HOSPEDES) {
    return base({ ...gente, motivo: 'capacidade' });
  }

  const whats = (motivo: MotivoDatas, familia: Familia | null = null, total: number | null = null): ResultadoDatas => base({
    ...gente,
    ok: motivo === 'ok',
    motivo,
    familia,
    total,
    destino: 'whatsapp',
    conta: total !== null && familia === 'geral' ? contaGeral(adultos, noites, total) : total !== null && familia === 'detox' ? contaDetox(pedido, noites, total) : null,
    linkWhatsapp: whatsappUrl(mensagemReserva(pedido, adultos, total)),
    notaCancelamento: total !== null && familia === 'geral' && !cancelamentoGeral ? NOTA_CANCELAMENTO_WHATSAPP : null,
  });

  if (lista.some(noiteSobConsulta)) return whats('consulta');
  if (pessoas >= GRUPO_WHATSAPP || pessoas > MAX_POR_BANGALO * bangalos) return whats('lotacao');

  const classes = new Set(lista.map(classeNoite));
  if (classes.has('sem-preco')) return whats('sem-preco');

  const familias = [...classes].filter((c): c is Familia => c !== 'sem-preco');
  if (familias.length !== 1) return whats('mistura');
  const familia = familias[0];

  if (familia === 'detox') {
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

  if (cri03 > 0 || cri412 > 0) return whats('criancas', familia);
  if (familia === 'geral' && !liberado) return whats('oculto', 'geral');

  const total = familia === 'geral'
    ? DIARIA_GERAL_PP * adultos * noites + LIMPEZA_ESTADIA
    : lista.reduce((soma, iso) => soma + (PRECO_NOITE_REVEILLON[iso] as number) * adultos, 0);
  if (familia === 'geral' && !cancelamentoGeral) return whats('ok', 'geral', total);
  return pago(base({
    ...gente,
    familia,
    conta: familia === 'geral' ? contaGeral(adultos, noites, total) : null,
    textoCancelamento: familia === 'geral' ? cancelamentoGeral : null,
  }), total);
}

export const OCUPACOES_DETOX = DETOX.ocupacoes;
