import { db } from '../database/database';
import { paraISO, deISO, diasAte } from '../utils/datas';

export interface Racao {
  id: number;
  pet_id: number;
  usuario_id: number;
  nome: string;
  tamanho_kg: number;
  consumo_diario_g: number;
  data_abertura: string | null;
  observacoes: string | null;
}

export interface CompraRacao {
  id: number;
  racao_id: number;
  usuario_id: number;
  data: string;
  loja: string;
  preco: number;
  tamanho_kg: number;
}

export interface DadosRacao {
  nome: string;
  tamanhoKg: number;
  consumoDiarioG: number;
  dataAbertura: string | null;
  observacoes: string;
}

export interface DadosCompra {
  data: string;
  loja: string;
  preco: number;
  tamanhoKg: number;
}

// ---------- Rações ----------

export function listarRacoes(petId: number, usuarioId: number): Racao[] {
  return db.getAllSync<Racao>(
    'SELECT * FROM racoes WHERE pet_id = ? AND usuario_id = ? ORDER BY id DESC',
    [petId, usuarioId]
  );
}

export function cadastrarRacao(petId: number, usuarioId: number, dados: DadosRacao) {
  const resultado = db.runSync(
    `INSERT INTO racoes (pet_id, usuario_id, nome, tamanho_kg, consumo_diario_g, data_abertura, observacoes)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      petId,
      usuarioId,
      dados.nome.trim(),
      dados.tamanhoKg,
      dados.consumoDiarioG,
      dados.dataAbertura,
      dados.observacoes.trim() || null,
    ]
  );
  return resultado.lastInsertRowId;
}

export function editarRacao(racaoId: number, usuarioId: number, dados: DadosRacao) {
  return db.runSync(
    `UPDATE racoes
     SET nome = ?, tamanho_kg = ?, consumo_diario_g = ?, data_abertura = ?, observacoes = ?
     WHERE id = ? AND usuario_id = ?`,
    [
      dados.nome.trim(),
      dados.tamanhoKg,
      dados.consumoDiarioG,
      dados.dataAbertura,
      dados.observacoes.trim() || null,
      racaoId,
      usuarioId,
    ]
  );
}

export function excluirRacao(racaoId: number, usuarioId: number) {
  return db.runSync('DELETE FROM racoes WHERE id = ? AND usuario_id = ?', [racaoId, usuarioId]);
}

// Marca que um pacote novo foi aberto (a previsão recomeça a partir desta data)
export function abrirPacoteNovo(racaoId: number, usuarioId: number, data: string = paraISO(new Date())) {
  return db.runSync('UPDATE racoes SET data_abertura = ? WHERE id = ? AND usuario_id = ?', [
    data,
    racaoId,
    usuarioId,
  ]);
}

// ---------- Compras ----------

export function listarCompras(racaoId: number, usuarioId: number): CompraRacao[] {
  return db.getAllSync<CompraRacao>(
    'SELECT * FROM compras_racao WHERE racao_id = ? AND usuario_id = ? ORDER BY data DESC, id DESC',
    [racaoId, usuarioId]
  );
}

export function registrarCompra(racaoId: number, usuarioId: number, dados: DadosCompra) {
  const resultado = db.runSync(
    `INSERT INTO compras_racao (racao_id, usuario_id, data, loja, preco, tamanho_kg)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [racaoId, usuarioId, dados.data, dados.loja.trim(), dados.preco, dados.tamanhoKg]
  );
  return resultado.lastInsertRowId;
}

export function excluirCompra(compraId: number, usuarioId: number) {
  return db.runSync('DELETE FROM compras_racao WHERE id = ? AND usuario_id = ?', [compraId, usuarioId]);
}

// ---------- Cálculos ----------

export type StatusRacao = 'sem_dados' | 'ok' | 'acabando' | 'acabou';

export interface PrevisaoRacao {
  status: StatusRacao;
  diasRestantes: number | null;
  dataFim: string | null;
}

// Calcula até quando o pacote aberto dura, pelo tamanho e consumo diário
export function previsaoTermino(racao: Racao): PrevisaoRacao {
  if (!racao.data_abertura || racao.consumo_diario_g <= 0 || racao.tamanho_kg <= 0) {
    return { status: 'sem_dados', diasRestantes: null, dataFim: null };
  }
  const duracaoDias = Math.floor((racao.tamanho_kg * 1000) / racao.consumo_diario_g);
  const fim = deISO(racao.data_abertura);
  fim.setDate(fim.getDate() + duracaoDias);
  const dataFim = paraISO(fim);
  const dias = diasAte(dataFim);
  const status: StatusRacao = dias < 0 ? 'acabou' : dias <= 5 ? 'acabando' : 'ok';
  return { status, diasRestantes: dias, dataFim };
}

export interface ResumoPrecos {
  quantidade: number;
  ultimoPrecoKg: number | null;
  menorPrecoKg: number | null;
  lojaMaisBarata: string | null;
  mediaPrecoKg: number | null;
}

export function precoPorKg(compra: CompraRacao): number {
  return compra.tamanho_kg > 0 ? compra.preco / compra.tamanho_kg : 0;
}

// Compara as compras: último preço, menor preço (e onde) e média, sempre por kg
export function resumoPrecos(compras: CompraRacao[]): ResumoPrecos {
  const validas = compras.filter((c) => c.tamanho_kg > 0);
  if (validas.length === 0) {
    return { quantidade: 0, ultimoPrecoKg: null, menorPrecoKg: null, lojaMaisBarata: null, mediaPrecoKg: null };
  }
  const maisBarata = validas.reduce((menor, c) => (precoPorKg(c) < precoPorKg(menor) ? c : menor));
  const soma = validas.reduce((total, c) => total + precoPorKg(c), 0);
  return {
    quantidade: validas.length,
    ultimoPrecoKg: precoPorKg(validas[0]),
    menorPrecoKg: precoPorKg(maisBarata),
    lojaMaisBarata: maisBarata.loja,
    mediaPrecoKg: soma / validas.length,
  };
}

export function formatarReais(valor: number): string {
  return `R$ ${valor.toFixed(2).replace('.', ',')}`;
}

// Rações que acabam nos próximos dias (ou já acabaram), de todos os pets (para lembretes)
export function racoesAcabando(usuarioId: number, dias: number = 5) {
  const todas = db.getAllSync<Racao & { pet_nome: string }>(
    `SELECT r.*, p.nome AS pet_nome
     FROM racoes r
     JOIN pets p ON p.id = r.pet_id
     WHERE r.usuario_id = ?`,
    [usuarioId]
  );
  return todas
    .map((r) => ({ racao: r, previsao: previsaoTermino(r) }))
    .filter((x) => x.previsao.diasRestantes !== null && x.previsao.diasRestantes <= dias);
}