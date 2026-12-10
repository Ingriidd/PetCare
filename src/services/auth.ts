
import * as SQLite from 'expo-sqlite';
import * as Crypto from 'expo-crypto';

const db = SQLite.openDatabaseSync('petcare.db');

// Gera um salt aleatório para cada senha
async function gerarSalt(): Promise<string> {
  const bytes = await Crypto.getRandomBytesAsync(16);

  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

// Gera o hash da senha
async function gerarHash(
  senha: string,
  salt: string
): Promise<string> {
  let hash = senha + salt;

  for (let i = 0; i < 10000; i++) {
    hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      hash
    );
  }

  return hash;
}

// Cadastra um novo usuário
export async function cadastrarUsuario(
  nome: string,
  email: string,
  senha: string
) {
  try {
    const nomeLimpo = nome.trim();
    const emailLimpo = email.trim().toLowerCase();

    if (!nomeLimpo || !emailLimpo || !senha) {
      return {
        sucesso: false,
        mensagem: 'Preencha todos os campos.',
      };
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
      return {
        sucesso: false,
        mensagem: 'Informe um e-mail válido.',
      };
    }

    if (senha.length < 8) {
      return {
        sucesso: false,
        mensagem: 'A senha precisa ter pelo menos 8 caracteres.',
      };
    }

    const usuarioExistente = db.getFirstSync(
      'SELECT id FROM usuarios WHERE email = ?',
      [emailLimpo]
    );

    if (usuarioExistente) {
      return {
        sucesso: false,
        mensagem: 'Este e-mail já está cadastrado.',
      };
    }

    const salt = await gerarSalt();
    const hash = await gerarHash(senha, salt);

    db.runSync(
      'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
      [nomeLimpo, emailLimpo, `${salt}:${hash}`]
    );

    return {
      sucesso: true,
      mensagem: 'Cadastro realizado com sucesso!',
    };

  } catch (error) {
    console.error('Erro ao cadastrar usuário:', error);

    return {
      sucesso: false,
      mensagem: 'Não foi possível realizar o cadastro.',
    };
  }
}

// Realiza o login
export async function loginUsuario(
  email: string,
  senha: string
) {
  try {
    const emailLimpo = email.trim().toLowerCase();

    if (!emailLimpo || !senha) {
      return {
        sucesso: false,
        mensagem: 'Preencha e-mail e senha.',
      };
    }

    const usuario = db.getFirstSync(
      'SELECT id, nome, email, senha FROM usuarios WHERE email = ?',
      [emailLimpo]
    ) as {
      id: number;
      nome: string;
      email: string;
      senha: string;
    } | null;

    if (!usuario) {
      return {
        sucesso: false,
        mensagem: 'E-mail ou senha incorretos.',
      };
    }

    const [salt, hashSalvo] = usuario.senha.split(':');

    if (!salt || !hashSalvo) {
      return {
        sucesso: false,
        mensagem: 'Dados de autenticação inválidos.',
      };
    }

    const hashDigitado = await gerarHash(senha, salt);

    if (hashDigitado !== hashSalvo) {
      return {
        sucesso: false,
        mensagem: 'E-mail ou senha incorretos.',
      };
    }

    return {
      sucesso: true,
      mensagem: 'Login realizado com sucesso!',
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
      },
    };

  } catch (error) {
    console.error('Erro ao realizar login:', error);

    return {
      sucesso: false,
      mensagem: 'Não foi possível realizar o login.',
    };
  }
}

// Busca um usuário pelo id (usado para restaurar a sessão)
export function buscarUsuarioPorId(id: number) {
  return db.getFirstSync<{ id: number; nome: string; email: string }>(
    'SELECT id, nome, email FROM usuarios WHERE id = ?',
    [id]
  );
}

export interface PerfilUsuario {
  id: number;
  nome: string;
  email: string;
  foto: string | null;
  cidade: string | null;
}

// Busca os dados completos do perfil
export function buscarPerfil(id: number): PerfilUsuario | null {
  return db.getFirstSync<PerfilUsuario>(
    'SELECT id, nome, email, foto, cidade FROM usuarios WHERE id = ?',
    [id]
  );
}

// Atualiza nome, e-mail e cidade
export function atualizarPerfil(id: number, nome: string, email: string, cidade: string) {
  const nomeLimpo = nome.trim();
  const emailLimpo = email.trim().toLowerCase();

  if (!nomeLimpo) {
    return { sucesso: false, mensagem: 'Informe seu nome.' };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
    return { sucesso: false, mensagem: 'Informe um e-mail válido.' };
  }

  try {
    const outraConta = db.getFirstSync(
      'SELECT id FROM usuarios WHERE email = ? AND id <> ?',
      [emailLimpo, id]
    );

    if (outraConta) {
      return { sucesso: false, mensagem: 'Este e-mail já está sendo usado por outra conta.' };
    }

    db.runSync(
      'UPDATE usuarios SET nome = ?, email = ?, cidade = ? WHERE id = ?',
      [nomeLimpo, emailLimpo, cidade.trim() || null, id]
    );

    return { sucesso: true, mensagem: 'Perfil atualizado!' };
  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    return { sucesso: false, mensagem: 'Não foi possível atualizar o perfil.' };
  }
}

// Atualiza a foto de perfil
export function atualizarFotoUsuario(id: number, foto: string | null) {
  return db.runSync('UPDATE usuarios SET foto = ? WHERE id = ?', [foto, id]);
}

// Altera a senha, conferindo a senha atual
export async function alterarSenha(id: number, senhaAtual: string, novaSenha: string) {
  try {
    if (novaSenha.length < 8) {
      return { sucesso: false, mensagem: 'A nova senha precisa ter pelo menos 8 caracteres.' };
    }

    const usuario = db.getFirstSync<{ senha: string }>(
      'SELECT senha FROM usuarios WHERE id = ?',
      [id]
    );

    if (!usuario) {
      return { sucesso: false, mensagem: 'Usuário não encontrado.' };
    }

    const [salt, hashSalvo] = usuario.senha.split(':');
    const hashAtual = salt ? await gerarHash(senhaAtual, salt) : '';

    if (!salt || hashAtual !== hashSalvo) {
      return { sucesso: false, mensagem: 'A senha atual está incorreta.' };
    }

    const novoSalt = await gerarSalt();
    const novoHash = await gerarHash(novaSenha, novoSalt);

    db.runSync('UPDATE usuarios SET senha = ? WHERE id = ?', [`${novoSalt}:${novoHash}`, id]);

    return { sucesso: true, mensagem: 'Senha alterada com sucesso!' };
  } catch (error) {
    console.error('Erro ao alterar senha:', error);
    return { sucesso: false, mensagem: 'Não foi possível alterar a senha.' };
  }
}