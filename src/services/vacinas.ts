import { db } from '../database/database';

export interface Vacina {
  id: number;
  pet_id: number;
  usuario_id: number;
  nome: string;
  data_aplicacao: string;
  proxima_dose: string | null;
  veterinario: string | null;
  observacoes: string | null;
}

export interface DadosVacina {
  nome: string;
  dataAplicacao: string;
  proximaDose: string | null;
  veterinario: string;
  observacoes: string;
}

export function listarVacinas(petId: number, usuarioId: number): Vacina[] {
  return db.getAllSync<Vacina>(
    'SELECT * FROM vacinas WHERE pet_id = ? AND usuario_id = ? ORDER BY data_aplicacao DESC, id DESC',
    [petId, usuarioId]
  );
}

export function cadastrarVacina(petId: number, usuarioId: number, dados: DadosVacina) {
  const resultado = db.runSync(
    `INSERT INTO vacinas (pet_id, usuario_id, nome, data_aplicacao, proxima_dose, veterinario, observacoes)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      petId,
      usuarioId,
      dados.nome.trim(),
      dados.dataAplicacao,
      dados.proximaDose,
      dados.veterinario.trim() || null,
      dados.observacoes.trim() || null,
    ]
  );
  return resultado.lastInsertRowId;
}

export function editarVacina(vacinaId: number, usuarioId: number, dados: DadosVacina) {
  return db.runSync(
    `UPDATE vacinas
     SET nome = ?, data_aplicacao = ?, proxima_dose = ?, veterinario = ?, observacoes = ?
     WHERE id = ? AND usuario_id = ?`,
    [
      dados.nome.trim(),
      dados.dataAplicacao,
      dados.proximaDose,
      dados.veterinario.trim() || null,
      dados.observacoes.trim() || null,
      vacinaId,
      usuarioId,
    ]
  );
}

export function excluirVacina(vacinaId: number, usuarioId: number) {
  return db.runSync('DELETE FROM vacinas WHERE id = ? AND usuario_id = ?', [vacinaId, usuarioId]);
}

// Reforços atrasados ou que vencem nos próximos dias (para lembretes)
export function proximosReforcos(usuarioId: number, dias: number = 30) {
  return db.getAllSync<Vacina & { pet_nome: string }>(
    `SELECT v.*, p.nome AS pet_nome
     FROM vacinas v
     JOIN pets p ON p.id = v.pet_id
     WHERE v.usuario_id = ?
       AND v.proxima_dose IS NOT NULL
       AND v.proxima_dose <= date('now', 'localtime', ?)
     ORDER BY v.proxima_dose ASC`,
    [usuarioId, `+${dias} days`]
  );
}