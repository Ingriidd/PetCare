import { db } from '../database/database';

export interface Consulta {
  id: number;
  pet_id: number;
  usuario_id: number;
  data: string;
  hora: string | null;
  motivo: string;
  local: string | null;
  veterinario: string | null;
  observacoes: string | null;
}

export interface DadosConsulta {
  data: string;
  hora: string | null;
  motivo: string;
  local: string;
  veterinario: string;
  observacoes: string;
}

export function listarConsultas(petId: number, usuarioId: number): Consulta[] {
  return db.getAllSync<Consulta>(
    'SELECT * FROM consultas WHERE pet_id = ? AND usuario_id = ? ORDER BY data DESC, hora DESC',
    [petId, usuarioId]
  );
}

export function cadastrarConsulta(petId: number, usuarioId: number, dados: DadosConsulta) {
  const resultado = db.runSync(
    `INSERT INTO consultas (pet_id, usuario_id, data, hora, motivo, local, veterinario, observacoes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      petId,
      usuarioId,
      dados.data,
      dados.hora,
      dados.motivo.trim(),
      dados.local.trim() || null,
      dados.veterinario.trim() || null,
      dados.observacoes.trim() || null,
    ]
  );
  return resultado.lastInsertRowId;
}

export function editarConsulta(consultaId: number, usuarioId: number, dados: DadosConsulta) {
  return db.runSync(
    `UPDATE consultas
     SET data = ?, hora = ?, motivo = ?, local = ?, veterinario = ?, observacoes = ?
     WHERE id = ? AND usuario_id = ?`,
    [
      dados.data,
      dados.hora,
      dados.motivo.trim(),
      dados.local.trim() || null,
      dados.veterinario.trim() || null,
      dados.observacoes.trim() || null,
      consultaId,
      usuarioId,
    ]
  );
}

export function excluirConsulta(consultaId: number, usuarioId: number) {
  return db.runSync('DELETE FROM consultas WHERE id = ? AND usuario_id = ?', [consultaId, usuarioId]);
}

// Consultas de hoje até os próximos dias (para lembretes)
export function proximasConsultas(usuarioId: number, dias: number = 30) {
  return db.getAllSync<Consulta & { pet_nome: string }>(
    `SELECT c.*, p.nome AS pet_nome
     FROM consultas c
     JOIN pets p ON p.id = c.pet_id
     WHERE c.usuario_id = ?
       AND c.data >= date('now', 'localtime')
       AND c.data <= date('now', 'localtime', ?)
     ORDER BY c.data ASC, c.hora ASC`,
    [usuarioId, `+${dias} days`]
  );
}