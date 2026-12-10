import React from 'react';
import { Image } from 'react-native';
import IlustracaoPet from './IlustracaoPet';

interface AvatarPetProps {
  foto?: string | null;
  especie?: string;
  tamanho: number;
}

// Mostra a foto do pet; se não houver foto, mostra a ilustração da espécie
export default function AvatarPet({ foto, especie, tamanho }: AvatarPetProps) {
  if (foto) {
    return (
      <Image
        source={{ uri: foto }}
        style={{ width: tamanho, height: tamanho, borderRadius: tamanho / 2 }}
      />
    );
  }
  return <IlustracaoPet especie={especie} tamanho={Math.round(tamanho * 0.76)} />;
}