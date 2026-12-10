import { provedorOSM } from './osm';
import { ProvedorLocais } from './tipos';

// Provedor de busca em uso. Para trocar (ex.: Google Places), basta mudar esta linha.
export const provedorLocais: ProvedorLocais = provedorOSM;

export * from './tipos';
export * from './geo';
export * from './mapas';