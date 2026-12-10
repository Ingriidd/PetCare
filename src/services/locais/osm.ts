import { CategoriaBusca, Coordenadas, Local, ProvedorLocais } from './tipos';
import { distanciaKm } from './geo';

const ENDPOINT = 'https://overpass-api.de/api/interpreter';

interface ElementoOSM {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

function montarConsulta(origem: Coordenadas, categoria: CategoriaBusca, raio: number): string {
  const area = `(around:${raio},${origem.latitude},${origem.longitude})`;
  const filtro = categoria === 'petshops' ? `nwr["shop"="pet"]${area};` : `nwr["amenity"="veterinary"]${area};`;
  return `[out:json][timeout:25];(${filtro});out center;`;
}

function montarEndereco(t: Record<string, string>): string | null {
  const rua = [t['addr:street'], t['addr:housenumber']].filter(Boolean).join(', ');
  const partes = [rua, t['addr:suburb'], t['addr:city']].filter(Boolean);
  return partes.length ? partes.join(' • ') : null;
}

export const provedorOSM: ProvedorLocais = {
  nome: 'OpenStreetMap',

  async buscarProximos(origem, categoria, raioMetros) {
    const resposta = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'PetCareApp/1.0 (projeto de estudo)',
      },
      body: `data=${encodeURIComponent(montarConsulta(origem, categoria, raioMetros))}`,
    });
    if (!resposta.ok) throw new Error('FALHA_REDE');

    const dados: { elements: ElementoOSM[] } = await resposta.json();

    const locais = dados.elements
      .map((e): Local | null => {
        const lat = e.lat ?? e.center?.lat;
        const lon = e.lon ?? e.center?.lon;
        if (lat === undefined || lon === undefined) return null;

        const t = e.tags ?? {};
        const tipo = t.shop === 'pet' ? 'petshop' : 'veterinario';
        const horario = t.opening_hours ?? null;

        return {
          id: `osm-${e.type}-${e.id}`,
          nome:
            t.name ??
            (tipo === 'petshop' ? 'Pet shop (nome não cadastrado)' : 'Clínica veterinária (nome não cadastrado)'),
          tipo,
          endereco: montarEndereco(t),
          latitude: lat,
          longitude: lon,
          distanciaKm: distanciaKm(origem, { latitude: lat, longitude: lon }),
          telefone: t.phone ?? t['contact:phone'] ?? null,
          horario,
          aberto24h: horario?.trim() === '24/7',
          atendeEmergencia: t.emergency === 'yes',
          fonte: 'OpenStreetMap',
        };
      })
      .filter((l): l is Local => l !== null);

    // Emergência: só entra quem tem confirmação de 24h ou de atendimento de emergência
    const filtrados =
      categoria === 'emergencia' ? locais.filter((l) => l.aberto24h || l.atendeEmergencia) : locais;

    return filtrados.sort((a, b) => a.distanciaKm - b.distanciaKm).slice(0, 40);
  },
};