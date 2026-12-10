import { Linking } from 'react-native';
import { Local } from './tipos';

// Abre o local no Google Maps (app ou navegador)
export function abrirNoMapa(local: Local) {
  const destino = encodeURIComponent(`${local.latitude},${local.longitude}`);
  return Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${destino}`);
}

// Abre o Google Maps já com a rota até o local
export function abrirRota(local: Local) {
  return Linking.openURL(
    `https://www.google.com/maps/dir/?api=1&destination=${local.latitude},${local.longitude}`
  );
}

// Abre o discador do celular com o número preenchido
export function ligar(telefone: string) {
  return Linking.openURL(`tel:${telefone.replace(/[^\d+]/g, '')}`);
}