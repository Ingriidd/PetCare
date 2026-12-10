export type CategoriaBusca = 'veterinarios' | 'petshops' | 'emergencia';

export interface Coordenadas {
  latitude: number;
  longitude: number;
}

export interface Local {
  id: string;
  nome: string;
  tipo: 'veterinario' | 'petshop';
  endereco: string | null;
  latitude: number;
  longitude: number;
  distanciaKm: number;
  telefone: string | null;
  horario: string | null;
  aberto24h: boolean;
  atendeEmergencia: boolean;
  fonte: string;
}

// Todo serviço de busca (OpenStreetMap, Google Places...) precisa seguir este formato
export interface ProvedorLocais {
  nome: string;
  buscarProximos(origem: Coordenadas, categoria: CategoriaBusca, raioMetros: number): Promise<Local[]>;
}