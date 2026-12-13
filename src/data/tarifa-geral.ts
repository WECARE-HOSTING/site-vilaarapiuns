/**
 * Calendário geral de reservas, em português, em /pt/reservar-datas/.
 *
 * A semana do Réveillon é noite a noite. `null` não tem preço automático:
 * a estadia inteira vai para o WhatsApp. Trocar um `null` por um número
 * abre aquela noite sozinha. A noite de 31/12 já tem preço; as vizinhas
 * ainda não. Com o mínimo de 2 noites, uma estadia que inclui 31/12
 * também inclui 30/12 ou 01/01 e, hoje, cai no WhatsApp. É o esperado.
 *
 * Noites de Detox (02 a 09/01) usam a tabela em detox-tabela.ts.
 * A noite de 01/01 está nas duas janelas: aqui ela não tem preço
 * automático. O checkout do Detox em /pt/lp/pagar-detox/ não muda
 * e continua aceitando check-in em 01/01.
 *
 * Fora dessas noites, inclusive no Carnaval: diária por adulto e uma
 * limpeza por estadia, se PRECO_PUBLICO_LIBERADO. Criança fora do
 * Detox ainda não tem regra: a estadia vai para o WhatsApp.
 */
import { DETOX, totalDetox } from '@/data/detox-tabela';
import { REVEILLON, linkPagamento } from '@/data/reveillon-tabela';
import { SITE, whatsappUrl } from '@/data/site';

export const PRECO_PUBLICO_LIBERADO = true;
export const DIARIA_GERAL_PP = 850;
export const LIMPEZA_ESTADIA = 350;

/** Por adulto, na noite de 31/12/2026. A ocupação não muda este valor. */
export const NOITE_ANO_NOVO_PP = 3000;
export const NOITE_ANO_NOVO = '2026-12-31';

/**
 * Preço automático por adulto na semana 28/12–01/01.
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
export const TOTAL_BANGALOS = SITE.capacity.cabins;
export const MAX_HOSPEDES = SITE.capacity.maxGuests;
/** Mesma conta do Réveillon e do Detox. O identificador só entra no link. */
export const CONTA_INFINITEPAY = REVEILLON.tag;

export const PACOTE_REVEILLON_HREF = '/pt/lp/pagar-reveillon/';
export const LINK_PACOTE_ROTULO = 'Pacote fechado de 5 noites, de 28/12 a 2/1';

export const TEXTO_CARTAO = 'Cartão de crédito em até 12x, pela InfinitePay.';
export const TEXTO_PAGAMENTO = 'A reserva direta no site é com pagamento integral no cartão. Sinal só para grupos grandes, pelo WhatsApp +55 11 96851-8330.';
export const TEXTO_FORA = 'Voo, transporte até a Villa e passeios não estão incluídos.';
export const TEXTO_REFEICOES_GERAL = 'Café da manhã, almoço e jantar incluídos.';
export const TEXTO_ABRINDO = 'Abrindo o pagamento…';
export const TEXTO_LIMPEZA = 'O total inclui a limpeza da estadia, cobrada uma vez.';

export const MSG_DATAS = 'Escolha o check-in e o check-out.';
export const MSG_NOITES = 'A estadia mínima é de 2 noites.';
export const MSG_VAZIO = 'Escolha ao menos um bangalô.';
export const MSG_SEM_PRECO = 'Estas noites não têm preço automático neste calendário. Reserve pelo WhatsApp.';
export const MSG_CRIANCAS = 'O valor para crianças nestas datas ainda não está definido. Reserve pelo WhatsApp.';
export const MSG_MISTURA = 'Esta estadia junta noites de regras diferentes. Reserve pelo WhatsApp.';
export const MSG_OCULTO = 'Estas datas ainda não têm preço automático neste calendário. Reserve pelo WhatsApp.';
export const MSG_DUVIDA = 'Olá! Tenho uma dúvida sobre reservar datas na Villa Arapiuns.';

export type ClasseNoite = 'sem-preco' | 'flat' | 'detox' | 'geral';
export type Familia = 'flat' | 'detox' | 'geral';
export type MotivoDatas =
  | 'ok'
  | 'datas'
  | 'noites'
  | 'vazio'
  | 'capacidade'
  | 'sem-preco'
  | 'criancas'
  | 'mistura'
  | 'oculto';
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

export function classeNoite(iso: string): ClasseNoite {
  if (Object.prototype.hasOwnProperty.call(PRECO_NOITE_REVEILLON, iso)) {
    return PRECO_NOITE_REVEILLON[iso] === null ? 'sem-preco' : 'flat';
  }
  if (iso >= DETOX_NOITE_DE && iso <= DETOX_NOITE_ATE) return 'detox';
  return 'geral';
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

export function mensagemReserva(pedido: PedidoDatas, adultos: number): string {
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
  ].filter(Boolean).join(' ');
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
 * Total da estadia, ou WhatsApp quando a combinação de noites não tem
 * preço automático. Pagamento integral: o link, quando existe, leva o total.
 */
export function cotarDatas(pedido: PedidoDatas, opcoes: OpcoesCotacao = {}): ResultadoDatas {
  const liberado = opcoes.precoPublicoLiberado ?? PRECO_PUBLICO_LIBERADO;
  const lista = noitesDaEstadia(pedido.checkIn, pedido.checkOut);
  if (!lista) return base({});

  const noites = lista.length;
  const mostraPacoteReveillon = lista.some((iso) => Object.prototype.hasOwnProperty.call(PRECO_NOITE_REVEILLON, iso));
  if (noites < MIN_NOITES) return base({ noites, mostraPacoteReveillon, motivo: 'noites' });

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

  const classes = new Set(lista.map(classeNoite));
  const whats = (motivo: MotivoDatas, familia: Familia | null = null): ResultadoDatas => base({
    ...gente,
    motivo,
    familia,
    destino: 'whatsapp',
    linkWhatsapp: whatsappUrl(mensagemReserva(pedido, adultos)),
  });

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
    return pago(base({ ...gente, familia: 'detox' }), tabela.total);
  }

  if (cri03 > 0 || cri412 > 0) return whats('criancas', familia);
  if (familia === 'geral' && !liberado) return whats('oculto', 'geral');

  const total = familia === 'geral'
    ? DIARIA_GERAL_PP * adultos * noites + LIMPEZA_ESTADIA
    : lista.reduce((soma, iso) => soma + (PRECO_NOITE_REVEILLON[iso] as number) * adultos, 0);
  return pago(base({ ...gente, familia }), total);
}

export const OCUPACOES_DETOX = DETOX.ocupacoes;
