import React from 'react';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import Patinha from './Patinha';
import { CORES } from '../theme/cores';

export type TipoAnimal = 'cachorro' | 'gato' | 'outro';

export function identificarEspecie(especie?: string): TipoAnimal {
  const texto = (especie ?? '').toLowerCase().replace(/ã/g, 'a');
  if (texto.includes('gat') || texto.includes('felin')) return 'gato';
  if (texto.includes('cach') || texto.includes('cao') || texto.includes('canin')) return 'cachorro';
  return 'outro';
}

const ESCURO = '#2E2A27';

function Cachorro({ tamanho }: { tamanho: number }) {
  const pelo = '#E8B77D';
  const orelha = '#9C6B3F';
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 100 100">
      <Ellipse cx="22" cy="44" rx="11" ry="22" fill={orelha} transform="rotate(18 22 44)" />
      <Ellipse cx="78" cy="44" rx="11" ry="22" fill={orelha} transform="rotate(-18 78 44)" />
      <Ellipse cx="50" cy="54" rx="29" ry="28" fill={pelo} />
      <Ellipse cx="62" cy="45" rx="9" ry="8" fill={orelha} opacity={0.55} />
      <Ellipse cx="50" cy="68" rx="16" ry="12" fill={CORES.creme} />
      <Circle cx="39" cy="48" r="4" fill={ESCURO} />
      <Circle cx="61" cy="48" r="4" fill={ESCURO} />
      <Circle cx="40.3" cy="46.7" r="1.3" fill="#FFFFFF" />
      <Circle cx="62.3" cy="46.7" r="1.3" fill="#FFFFFF" />
      <Ellipse cx="50" cy="61" rx="6" ry="4.5" fill={ESCURO} />
      <Path d="M50 65 Q50 71 44 72 M50 65 Q50 71 56 72" stroke={ESCURO} strokeWidth={2} strokeLinecap="round" fill="none" />
      <Path d="M47 72.5 Q50 80 53 72.5 Z" fill="#E7716B" />
      <Circle cx="31" cy="60" r="4" fill="#F2A7A0" opacity={0.5} />
      <Circle cx="69" cy="60" r="4" fill="#F2A7A0" opacity={0.5} />
    </Svg>
  );
}

function Gato({ tamanho }: { tamanho: number }) {
  const pelo = '#F4B26A';
  const listra = '#D98A3D';
  const rosa = '#F4A7A3';
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 100 100">
      <Path d="M23 44 L27 12 L47 31 Z" fill={pelo} />
      <Path d="M77 44 L73 12 L53 31 Z" fill={pelo} />
      <Path d="M29 36 L30 20 L41 30 Z" fill={rosa} />
      <Path d="M71 36 L70 20 L59 30 Z" fill={rosa} />
      <Ellipse cx="50" cy="56" rx="30" ry="26" fill={pelo} />
      <Path d="M50 31 L50 40 M43 32 L45 39 M57 32 L55 39" stroke={listra} strokeWidth={3} strokeLinecap="round" />
      <Ellipse cx="50" cy="67" rx="13" ry="9" fill={CORES.creme} />
      <Ellipse cx="39" cy="52" rx="3.5" ry="5" fill={ESCURO} />
      <Ellipse cx="61" cy="52" rx="3.5" ry="5" fill={ESCURO} />
      <Circle cx="40.2" cy="50.2" r="1.2" fill="#FFFFFF" />
      <Circle cx="62.2" cy="50.2" r="1.2" fill="#FFFFFF" />
      <Path d="M46.5 61 L53.5 61 L50 65 Z" fill={rosa} />
      <Path d="M50 65 Q50 70 45.5 70 M50 65 Q50 70 54.5 70" stroke={ESCURO} strokeWidth={1.8} strokeLinecap="round" fill="none" />
      <Path d="M34 63 L14 59 M34 67 L14 69 M66 63 L86 59 M66 67 L86 69" stroke={ESCURO} strokeWidth={1.4} strokeLinecap="round" opacity={0.55} />
    </Svg>
  );
}

interface IlustracaoPetProps {
  especie?: string;
  tamanho?: number;
}

export default function IlustracaoPet({ especie, tamanho = 64 }: IlustracaoPetProps) {
  const tipo = identificarEspecie(especie);
  if (tipo === 'gato') return <Gato tamanho={tamanho} />;
  if (tipo === 'cachorro') return <Cachorro tamanho={tamanho} />;
  return <Patinha tamanho={Math.round(tamanho * 0.75)} cor={CORES.primaria} />;
}