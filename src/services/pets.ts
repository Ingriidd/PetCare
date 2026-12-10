import { db } from '../database/database';

export interface Pet {
  id: number;
  usuario_id: number;
  nome: string;
  especie: string;
  raca: string | null;
  idade: string;
  peso: number;
  sexo: string | null;
  observacoes: string | null;
  foto: string | null;
}

export function cadastrarPet(
  usuarioId: number,
  nome: string,
  especie: string,
  raca: string,
  idade: string,
  peso: number,
  sexo: string,
  observacoes: string
) {
  const resultado = db.runSync(
    `INSERT INTO pets
    (usuario_id, nome, especie, raca, idade, peso, sexo, observacoes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      usuarioId,
      nome.trim(),
      especie,
      raca.trim(),
      idade.trim(),
      peso,
      sexo,
      observacoes.trim(),
    ]
  );

  return resultado.lastInsertRowId;
}

export function listarPets(usuarioId: number): Pet[] {
  return db.getAllSync<Pet>(
    'SELECT * FROM pets WHERE usuario_id = ? ORDER BY id DESC',
    [usuarioId]
  );
}

export function excluirPet(petId: number, usuarioId: number) {
  return db.runSync(
    'DELETE FROM pets WHERE id = ? AND usuario_id = ?',
    [petId, usuarioId]
  );
}

export function editarPet(
  petId: number,
  usuarioId: number,
  nome: string,
  especie: string,
  raca: string,
  idade: string,
  peso: number,
  sexo: string,
  observacoes: string
) {
  return db.runSync(
    `UPDATE pets
     SET nome = ?, especie = ?, raca = ?, idade = ?,
         peso = ?, sexo = ?, observacoes = ?
     WHERE id = ? AND usuario_id = ?`,
    [
      nome.trim(),
      especie,
      raca.trim(),
      idade.trim(),
      peso,
      sexo,
      observacoes.trim(),
      petId,
      usuarioId,
    ]
  );
}

export function atualizarFotoPet(petId: number, usuarioId: number, foto: string | null) {
  return db.runSync(
    'UPDATE pets SET foto = ? WHERE id = ? AND usuario_id = ?',
    [foto, petId, usuarioId]
  );
}