import * as SecureStore from 'expo-secure-store';

const CHAVE_SESSAO = 'petcare_sessao_usuario';

// Guarda apenas o id do usuário (nunca a senha) no armazenamento seguro do celular
export async function salvarSessao(usuarioId: number) {
  await SecureStore.setItemAsync(CHAVE_SESSAO, String(usuarioId));
}

export async function lerSessao(): Promise<number | null> {
  const valor = await SecureStore.getItemAsync(CHAVE_SESSAO);
  const id = valor ? Number(valor) : NaN;
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function limparSessao() {
  await SecureStore.deleteItemAsync(CHAVE_SESSAO);
}