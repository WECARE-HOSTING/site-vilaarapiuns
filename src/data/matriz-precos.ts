/**
 * Matriz oficial de preços e calendário de modulação 2027.
 * Congelados em 29/12/2026. Pacotes comerciais: 3 e 5 noites, 1 a 26 hóspedes.
 *
 * Traslado fluvial Alter do Chão ↔ Villa: operado por operador fluvial local independente.
 * Nunca descrever esse trecho como serviço próprio da Villa.
 */

export const ALIMENTACAO_PP_DIA = 300;
export const COZINHEIRA_DIA = 500;
export const ANFITRIAO_DIA = 400;
export const LIMPEZA_BANGALO = 350;
export const TRASLADO_EMBARCACAO = 3000;
export const PAX_POR_EMBARCACAO = 12;
export const MARGEM_POUSADA_PADRAO = 0.5;
export const MARGEM_TRASLADO_PADRAO = 0.8;
export const MARGEM_AGRESSIVA = 0.7;
export const FATOR_SUPER_ALTA = 1.15;
export const FATOR_LUA_CHEIA_ALTA = 1.1;
export const MIN_NOITES_COTACAO = 3;
export const DATA_FIM_MODULACAO_2027 = '2027-12-31';
export const DATA_MAX_CALENDARIO = '2028-12-17';
export const REVEILLON_2027_DE = '2027-12-28';
export const REVEILLON_2027_ATE = '2028-01-02';

export type FaixaTemporada =
  | 'super-alta'
  | 'lua-cheia-alta'
  | 'alta'
  | 'lua-cheia-baixa'
  | 'baixa';

export type TabelaPreco = 'padrao' | 'agressiva';

export interface CustosEstadia {
  dias: number;
  bangalos: number;
  custoAlimentacao: number;
  custoCozinheira: number;
  custoAnfitriao: number;
  custoLimpeza: number;
  custoPousada: number;
  custoTraslado: number;
  embarcacoes: number;
}

export interface PrecoMatriz {
  custos: CustosEstadia;
  faixa: FaixaTemporada;
  tabela: TabelaPreco;
  fator: number;
  comTraslado: boolean;
  total: number;
  hospedagem: number;
  traslado: number;
  porPessoaNoite: number;
}

const DIA = 864e5;

function isoMaisUtc(iso: string, dias: number): string {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + dias * DIA).toISOString().slice(0, 10);
}

function noitesEntreUtc(checkIn: string, checkOut: string): string[] {
  const a = Date.parse(`${checkIn}T00:00:00Z`);
  const b = Date.parse(`${checkOut}T00:00:00Z`);
  const n = Math.round((b - a) / DIA);
  return Array.from({ length: n }, (_, i) => isoMaisUtc(checkIn, i));
}

/** Janelas de 3 noites da seção 4 do calendário 2027. Check-out exclusivo. */
export const JANELAS_LUA_CHEIA_2027 = [
  { checkIn: '2027-01-21', checkOut: '2027-01-24' },
  { checkIn: '2027-02-19', checkOut: '2027-02-22' },
  { checkIn: '2027-03-21', checkOut: '2027-03-24' },
  { checkIn: '2027-04-19', checkOut: '2027-04-22' },
  { checkIn: '2027-05-19', checkOut: '2027-05-22' },
  { checkIn: '2027-06-17', checkOut: '2027-06-20' },
  { checkIn: '2027-07-17', checkOut: '2027-07-20' },
  { checkIn: '2027-08-16', checkOut: '2027-08-19' },
  { checkIn: '2027-09-14', checkOut: '2027-09-17' },
  { checkIn: '2027-10-14', checkOut: '2027-10-17' },
  { checkIn: '2027-11-13', checkOut: '2027-11-16' },
  { checkIn: '2027-12-12', checkOut: '2027-12-15' },
] as const;

const FERIADOS_BAIXA_2027 = new Set(['2027-04-21', '2027-05-01', '2027-05-27', '2027-05-28', '2027-05-29']);

const PESO_FAIXA: Record<FaixaTemporada, number> = {
  'super-alta': 4,
  'lua-cheia-alta': 3,
  alta: 2,
  'lua-cheia-baixa': 2,
  baixa: 1,
};

export function centavos(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function bangalosMinimos(pax: number): number {
  return Math.ceil(Math.max(pax, 0) / 2);
}

export function bangalosDaEstadia(pax: number, bangalosInformados?: number): number {
  const minimo = bangalosMinimos(pax);
  const pedido = Math.floor(Number(bangalosInformados) || 0);
  return Math.max(minimo, pedido);
}

export function custosEstadia(pax: number, noites: number, bangalos?: number): CustosEstadia {
  const dias = noites + 1;
  const nBangalos = bangalosDaEstadia(pax, bangalos);
  const custoAlimentacao = ALIMENTACAO_PP_DIA * pax * dias;
  const custoCozinheira = COZINHEIRA_DIA * dias;
  const custoAnfitriao = ANFITRIAO_DIA * dias;
  const custoLimpeza = LIMPEZA_BANGALO * nBangalos;
  const embarcacoes = Math.ceil(pax / PAX_POR_EMBARCACAO);
  return {
    dias,
    bangalos: nBangalos,
    custoAlimentacao,
    custoCozinheira,
    custoAnfitriao,
    custoLimpeza,
    custoPousada: custoAlimentacao + custoCozinheira + custoAnfitriao + custoLimpeza,
    custoTraslado: embarcacoes * TRASLADO_EMBARCACAO,
    embarcacoes,
  };
}

export function precoPadrao(custos: CustosEstadia, comTraslado: boolean): number {
  const pousada = custos.custoPousada / MARGEM_POUSADA_PADRAO;
  if (!comTraslado) return centavos(pousada);
  return centavos(pousada + custos.custoTraslado / MARGEM_TRASLADO_PADRAO);
}

export function precoAgressivo(custos: CustosEstadia, comTraslado: boolean): number {
  const base = comTraslado ? custos.custoPousada + custos.custoTraslado : custos.custoPousada;
  return centavos(base / MARGEM_AGRESSIVA);
}

function noiteNaJanela(iso: string, checkIn: string, checkOut: string): boolean {
  return iso >= checkIn && iso < checkOut;
}

export function noiteLuaCheia(iso: string): boolean {
  return JANELAS_LUA_CHEIA_2027.some((janela) => noiteNaJanela(iso, janela.checkIn, janela.checkOut));
}

export function noiteSuperAlta(iso: string): boolean {
  if (iso >= '2027-02-06' && iso < '2027-02-10') return true;
  if (iso >= '2027-03-25' && iso < '2027-03-28') return true;
  if (iso >= '2027-09-01' && iso <= '2027-11-30') return true;
  if (iso >= '2027-12-24' && iso <= '2027-12-26') return true;
  if (iso >= REVEILLON_2027_DE && iso < REVEILLON_2027_ATE) return true;
  return false;
}

export function noiteAlta(iso: string): boolean {
  if (iso >= '2027-01-10' && iso <= '2027-01-31') return true;
  if (iso >= '2027-07-01' && iso <= '2027-08-31') return true;
  if (iso >= '2027-12-01' && iso <= '2027-12-23') return true;
  if (iso === '2027-12-27') return true;
  return FERIADOS_BAIXA_2027.has(iso);
}

export function noiteBaixa(iso: string): boolean {
  return iso >= '2027-02-01' && iso <= '2027-06-30';
}

export function faixaDaNoite(iso: string): FaixaTemporada | null {
  if (iso > DATA_FIM_MODULACAO_2027 && !(iso >= REVEILLON_2027_DE && iso < REVEILLON_2027_ATE)) {
    return null;
  }
  if (noiteSuperAlta(iso)) return 'super-alta';
  const lua = noiteLuaCheia(iso);
  if (lua && (iso.startsWith('2027-01') || iso.startsWith('2027-07') || iso.startsWith('2027-08') || iso.startsWith('2027-12'))) {
    return 'lua-cheia-alta';
  }
  if (lua && noiteBaixa(iso)) return 'lua-cheia-baixa';
  if (noiteAlta(iso)) return 'alta';
  if (noiteBaixa(iso)) return 'baixa';
  return null;
}

/**
 * Precedência para estadias que cruzam faixas:
 * Super Alta > Lua Cheia na Alta > Alta/Padrão (inclui Lua Cheia na baixa) > Baixa.
 */
export function faixaDaEstadia(checkIn: string, checkOut: string): FaixaTemporada | null {
  const noites = noitesEntreUtc(checkIn, checkOut);
  if (!noites.length) return null;
  let melhor: FaixaTemporada | null = null;
  for (const iso of noites) {
    const faixa = faixaDaNoite(iso);
    if (!faixa) return null;
    if (!melhor || PESO_FAIXA[faixa] > PESO_FAIXA[melhor]) melhor = faixa;
  }
  return melhor;
}

export function tabelaDaFaixa(faixa: FaixaTemporada): TabelaPreco {
  return faixa === 'baixa' ? 'agressiva' : 'padrao';
}

export function fatorDaFaixa(faixa: FaixaTemporada): number {
  if (faixa === 'super-alta') return FATOR_SUPER_ALTA;
  if (faixa === 'lua-cheia-alta') return FATOR_LUA_CHEIA_ALTA;
  return 1;
}

export function rotuloFaixa(faixa: FaixaTemporada): string {
  if (faixa === 'super-alta') return 'Super alta';
  if (faixa === 'lua-cheia-alta') return 'Lua cheia na alta';
  if (faixa === 'lua-cheia-baixa') return 'Lua cheia';
  if (faixa === 'alta') return 'Alta temporada';
  return 'Baixa temporada';
}

export function precoDaEstadia(
  pax: number,
  noites: number,
  faixa: FaixaTemporada,
  comTraslado: boolean,
  bangalos?: number,
): PrecoMatriz {
  const custos = custosEstadia(pax, noites, bangalos);
  const tabela = tabelaDaFaixa(faixa);
  const fator = fatorDaFaixa(faixa);
  const hospedagemBase = tabela === 'padrao'
    ? precoPadrao(custos, false)
    : precoAgressivo(custos, false);
  const totalBase = tabela === 'padrao'
    ? precoPadrao(custos, comTraslado)
    : precoAgressivo(custos, comTraslado);
  const hospedagem = centavos(hospedagemBase * fator);
  const total = centavos(totalBase * fator);
  const traslado = comTraslado ? centavos(total - hospedagem) : 0;
  return {
    custos,
    faixa,
    tabela,
    fator,
    comTraslado,
    total,
    hospedagem,
    traslado,
    porPessoaNoite: centavos(total / (pax * noites)),
  };
}

export function noiteCobertaPelaModulacao2027(iso: string): boolean {
  return faixaDaNoite(iso) !== null;
}
