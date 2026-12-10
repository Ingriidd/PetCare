import * as ImagePicker from 'expo-image-picker';
import { Directory, File, Paths } from 'expo-file-system';

export type OrigemFoto = 'camera' | 'galeria';

export class PermissaoNegadaError extends Error {}

async function pedirPermissao(origem: OrigemFoto): Promise<boolean> {
  const resposta =
    origem === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  return resposta.granted;
}

// Guarda uma cópia da foto dentro da pasta do app, para ela não sumir
function salvarCopia(uriOrigem: string, prefixo: string): string {
  const pasta = new Directory(Paths.document, 'fotos');
  if (!pasta.exists) pasta.create();
  const destino = new File(pasta, `${prefixo}_${Date.now()}.jpg`);
  new File(uriOrigem).copy(destino);
  return destino.uri;
}

// Abre a câmera ou a galeria e devolve o caminho da foto salva (ou null se cancelar)
export async function escolherFoto(origem: OrigemFoto, prefixo: string = 'pet'): Promise<string | null> {
  const permitido = await pedirPermissao(origem);
  if (!permitido) throw new PermissaoNegadaError('PERMISSAO_NEGADA');

  const opcoes: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  };

  const resultado =
    origem === 'camera'
      ? await ImagePicker.launchCameraAsync(opcoes)
      : await ImagePicker.launchImageLibraryAsync(opcoes);

  if (resultado.canceled || !resultado.assets?.length) return null;
  return salvarCopia(resultado.assets[0].uri, prefixo);
}

// Apaga uma foto que não é mais usada
export function apagarFoto(uri?: string | null) {
  if (!uri) return;
  try {
    const arquivo = new File(uri);
    if (arquivo.exists) arquivo.delete();
  } catch (error) {
    console.warn('Não foi possível apagar a foto:', error);
  }
}