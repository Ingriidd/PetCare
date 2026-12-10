import * as Location from 'expo-location';
import { Coordenadas } from './tipos';

const CABECALHOS = {
  'User-Agent': 'PetCareApp/1.0 (projeto de estudo)',
  'Accept-Language': 'pt-BR',
};

// Distância em linha reta entre dois pontos (fórmula de Haversine)
export function distanciaKm(a: Coordenadas, b: Coordenadas): number {
  const raioTerra = 6371;
  const rad = (graus: number) => (graus * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * raioTerra * Math.asin(Math.sqrt(h));
}

export function formatarDistancia(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1).replace('.', ',')} km`;
}

// Pede permissão e pega a localização atual do celular
export async function obterLocalizacaoAtual(): Promise<Coordenadas> {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  if (!granted) throw new Error('PERMISSAO_NEGADA');
  const posicao = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  return { latitude: posicao.coords.latitude, longitude: posicao.coords.longitude };
}

// Transforma um endereço em coordenadas usando o Nominatim (OpenStreetMap)
async function geocodificar(texto: string): Promise<Coordenadas | null> {
  const url =
    'https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&q=' +
    encodeURIComponent(texto);
  const resposta = await fetch(url, { headers: CABECALHOS });
  if (!resposta.ok) throw new Error('FALHA_REDE');
  const dados: { lat: string; lon: string }[] = await resposta.json();
  if (!dados.length) return null;
  return { latitude: Number(dados[0].lat), longitude: Number(dados[0].lon) };
}

// Aceita um CEP (8 números) ou o nome de uma cidade/bairro
export async function buscarCoordenadasPorTexto(
  texto: string
): Promise<{ coordenadas: Coordenadas; descricao: string } | null> {
  const limpo = texto.trim();
  const somenteNumeros = limpo.replace(/\D/g, '');
  const pareceCep = /^\d{8}$/.test(somenteNumeros) && limpo.replace(/[\s.-]/g, '').length === 8;

  if (pareceCep) {
    const resposta = await fetch(`https://viacep.com.br/ws/${somenteNumeros}/json/`);
    if (!resposta.ok) throw new Error('FALHA_REDE');
    const dados: {
      logradouro?: string;
      bairro?: string;
      localidade?: string;
      uf?: string;
      erro?: boolean | string;
    } = await resposta.json();
    if (dados.erro || !dados.localidade) return null;

    const descricao = [dados.logradouro, dados.bairro, `${dados.localidade} - ${dados.uf}`]
      .filter(Boolean)
      .join(', ');
    const porRua = dados.logradouro
      ? await geocodificar(`${dados.logradouro}, ${dados.localidade}, ${dados.uf}`)
      : null;
    const coordenadas = porRua ?? (await geocodificar(`${dados.localidade}, ${dados.uf}`));
    return coordenadas ? { coordenadas, descricao } : null;
  }

  const coordenadas = await geocodificar(limpo);
  return coordenadas ? { coordenadas, descricao: limpo } : null;
}