/**
 * Tabela do Retiro Detox no site. Valor por pessoa, por noite, na
 * ocupação cheia. Aprovado pelo dono em 11/12/2026.
 *
 * Janela: check-in a partir de 1/1/2027, check-out até 10/1/2027
 * (no máximo 9 noites, no mínimo 2). Preço cheio, sem código e sem Pix.
 * O link da InfinitePay só nasce na hora do clique, com o total já
 * calculado. O identificador da conta entra só na URL.
 */
import { linkPagamento } from '@/data/reveillon-tabela';

export const DETOX = {
  nome: 'Retiro Detox pós-Ano Novo',
  datas: '1 a 10/1/2027 · de 2 a 9 noites',
  /** Conta InfinitePay desta página. Mesma conta do Réveillon, decisão de 11/12/2026. */
  tag: 'wecarehosting',
  checkInMin: '2027-01-01',
  checkOutMax: '2027-01-10',
  /** Último check-in que ainda cabe 2 noites antes de 10/1. */
  checkInMax: '2027-01-08',
  minNoites: 2,
  maxNoites: 9,
  totalBangalos: 13,
  maxHospedes: 26,
  ocupacoes: [
    { nome: 'Single', pessoas: 1, precoPessoa: 1440 },
    { nome: 'Duplo', pessoas: 2, precoPessoa: 960 },
    { nome: 'Triplo', pessoas: 3, precoPessoa: 800 },
  ],
} as const;

export const TEXTO_PROMESSA = 'Um retiro para começar o ano devagar: o rio, a floresta e o silêncio.';
export const TEXTO_CARTAO = 'Cartão de crédito em até 12x, pela InfinitePay.';
export const TEXTO_REFEICOES = 'Café da manhã, almoço e jantar incluídos. Yoga e meditação guiadas.';
export const TEXTO_NAO_E_SAUDE = 'Não é tratamento nem programa de saúde.';
export const TEXTO_FORA = 'Voo, transporte até a Villa e passeios não estão incluídos.';
export const TEXTO_CANCELAMENTO = 'Cancelamento: reembolso de 100% até 30 dias antes do check-in. De 29 a 15 dias antes, reembolso de 50%. Com 14 dias ou menos, ou no-show, sem reembolso.';
export const TEXTO_DEVOLUCAO = 'Sem disponibilidade, devolução integral do valor.';
export const TEXTO_PAGAMENTO = 'O pagamento é integral, no cartão. Sinal só para grupos grandes, pelo WhatsApp +55 11 96851-8330.';
export const TEXTO_ABRINDO = 'Abrindo o pagamento…';
export const TEXTO_CAPACIDADE = 'A Villa tem 13 bangalôs e recebe até 26 pessoas. Acima disso, a proposta é à parte.';
/** 4–12: metade da diária da ocupação escolhida. Se houver mais de uma, vale a mais baixa, como no cálculo do Réveillon. 0–3: zero. */
export const NOTA_CRIANCAS = 'Crianças de 4 a 12 anos pagam 50% da diária por pessoa da ocupação escolhida. Até 3 anos não pagam.';
export const MSG_DUVIDA = 'Oi! Tenho uma dúvida sobre o Retiro Detox de 1 a 10/1/2027.';
export const MSG_NOITES = 'A estadia mínima é de 2 noites e a máxima é de 9, entre 1 e 10/1/2027.';
export const MSG_DATAS = 'O check-in e o check-out ficam entre 1 e 10/1/2027.';
export const MSG_VAZIO = 'Escolha ao menos um bangalô.';

export type MotivoDetox = 'ok' | 'noites' | 'datas' | 'vazio' | 'capacidade';

export interface PedidoDetox {
  checkIn: string;
  checkOut: string;
  single?: number;
  duplo?: number;
  triplo?: number;
  cri03?: number;
  cri412?: number;
}

export interface ResultadoDetox {
  ok: boolean;
  motivo: MotivoDetox;
  total: number;
  noites: number;
  pessoas: number;
  bangalos: number;
  /** Quanto as crianças de 4 a 12 acrescentam ao total. Até 3 anos entra como zero. */
  parteCriancas: number;
}

const DIA = 864e5;

function instante(iso: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const ms = Date.parse(`${iso}T00:00:00Z`);
  if (Number.isNaN(ms)) return null;
  if (new Date(ms).toISOString().slice(0, 10) !== iso) return null;
  return ms;
}

export function noitesEntre(checkIn: string, checkOut: string): number | null {
  const a = instante(checkIn);
  const b = instante(checkOut);
  if (a === null || b === null) return null;
  return Math.round((b - a) / DIA);
}

function inteiro(n: number | undefined): number {
  return Math.max(Math.floor(Number(n) || 0), 0);
}

/**
 * Total = diária da ocupação × adultos daquela ocupação × noites.
 * Criança de 4 a 12 paga metade da diária por pessoa da ocupação
 * escolhida. Com mais de uma ocupação, a metade usa a diária mais
 * baixa entre as escolhidas (a mesma regra de `cotar` no Réveillon).
 * Criança até 3 anos não entra no valor.
 */
export function totalDetox(pedido: PedidoDetox): ResultadoDetox {
  const vazio: ResultadoDetox = { ok: false, motivo: 'datas', total: 0, noites: 0, pessoas: 0, bangalos: 0, parteCriancas: 0 };
  const noites = noitesEntre(pedido.checkIn, pedido.checkOut);
  if (noites === null || pedido.checkIn >= pedido.checkOut) return vazio;
  const dentro = pedido.checkIn >= DETOX.checkInMin && pedido.checkOut <= DETOX.checkOutMax && pedido.checkIn < pedido.checkOut;
  if (!dentro) return { ...vazio, noites, motivo: 'datas' };
  if (noites < DETOX.minNoites || noites > DETOX.maxNoites) return { ...vazio, noites, motivo: 'noites' };

  const single = inteiro(pedido.single);
  const duplo = inteiro(pedido.duplo);
  const triplo = inteiro(pedido.triplo);
  const cri03 = inteiro(pedido.cri03);
  const cri412 = inteiro(pedido.cri412);
  const bangalos = single + duplo + triplo;
  const adultos = single * 1 + duplo * 2 + triplo * 3;
  const pessoas = adultos + cri03 + cri412;
  if (bangalos === 0) return { ...vazio, noites, pessoas, motivo: 'vazio' };
  if (bangalos > DETOX.totalBangalos || pessoas > DETOX.maxHospedes) {
    return { ok: false, motivo: 'capacidade', total: 0, noites, pessoas, bangalos, parteCriancas: 0 };
  }

  const linhas = [
    { qtd: single, pessoas: 1, preco: 1440 },
    { qtd: duplo, pessoas: 2, preco: 960 },
    { qtd: triplo, pessoas: 3, preco: 800 },
  ];
  let adultosCent = 0;
  const diarias: number[] = [];
  for (const linha of linhas) {
    if (!linha.qtd) continue;
    diarias.push(linha.preco);
    adultosCent += linha.qtd * linha.pessoas * linha.preco * 100 * noites;
  }
  const base = Math.min(...diarias);
  const parteCent = Math.round((cri412 * base * 100 * noites) / 2);
  const total = (adultosCent + parteCent) / 100;
  return {
    ok: total > 0,
    motivo: total > 0 ? 'ok' : 'vazio',
    total,
    noites,
    pessoas,
    bangalos,
    parteCriancas: parteCent / 100,
  };
}

/** Mesmo formato do Réveillon: https://pay.infinitepay.io/{tag}/{valor com vírgula}. */
export function linkDetox(reais: number): string {
  return linkPagamento(DETOX.tag, reais);
}
