import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

import { Pet, listarPets, excluirPet } from '../services/pets';
import IlustracaoPet, { identificarEspecie } from '../components/IlustracaoPet';
import Patinha from '../components/Patinha';
import AvatarPet from '../components/AvatarPet';
import { apagarFoto } from '../services/fotos';
import { CORES } from '../theme/cores';
import { FONTES } from '../theme/fontes';

type NomeIcone = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

interface MeusPetsProps {
  usuarioId: number;
  onVoltar: () => void;
  onAdicionar: () => void;
  onEditar: (pet: Pet) => void;
}

function iconeSexo(sexo: string): NomeIcone {
  const s = sexo.trim().toLowerCase();
  if (s.startsWith('f')) return 'gender-female';
  if (s.startsWith('m')) return 'gender-male';
  return 'help-circle-outline';
}

export default function MeusPets({
  usuarioId,
  onVoltar,
  onAdicionar,
  onEditar,
}: MeusPetsProps) {
  const [pets, setPets] = useState<Pet[]>([]);

  const carregarPets = useCallback(() => {
    try {
      setPets(listarPets(usuarioId));
    } catch (error) {
      console.error('Erro ao carregar pets:', error);
      Alert.alert('Erro', 'Não foi possível carregar seus pets.');
    }
  }, [usuarioId]);

  useEffect(() => {
    carregarPets();
  }, [carregarPets]);

  function confirmarExclusao(pet: Pet) {
    Alert.alert(
      'Excluir pet',
      `Deseja realmente excluir ${pet.nome}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            try {
              excluirPet(pet.id, usuarioId);
              apagarFoto(pet.foto);
              carregarPets();
            } catch (error) {
              console.error('Erro ao excluir pet:', error);
              Alert.alert('Erro', 'Não foi possível excluir o pet.');
            }
          },
        },
      ]
    );
  }

  const quantidade =
    pets.length === 1 ? '1 pet cadastrado' : `${pets.length} pets cadastrados`;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.conteudoScroll}
      >
        <View style={styles.cabecalho}>
          <View style={[styles.patinhaDecor, { top: 40, right: 30, transform: [{ rotate: '20deg' }] }]}>
            <Patinha tamanho={40} cor={CORES.primariaClara} />
          </View>
          <View style={[styles.patinhaDecor, { top: 100, left: 170, transform: [{ rotate: '-20deg' }] }]}>
            <Patinha tamanho={24} cor={CORES.primariaClara} />
          </View>

          <View style={styles.cabecalhoLinha}>
            <TouchableOpacity
              style={styles.botaoIcone}
              onPress={onVoltar}
              accessibilityLabel="Voltar"
            >
              <MaterialCommunityIcons name="arrow-left" size={22} color={CORES.branco} />
            </TouchableOpacity>

            <View style={styles.cabecalhoTextos}>
              <Text style={styles.titulo}>Meus pets</Text>
              <Text style={styles.subtitulo}>{quantidade}</Text>
            </View>

            <TouchableOpacity
              style={[styles.botaoIcone, styles.botaoIconeCreme]}
              onPress={onAdicionar}
              accessibilityLabel="Adicionar pet"
            >
              <MaterialCommunityIcons name="plus" size={24} color={CORES.primariaEscura} />
            </TouchableOpacity>
          </View>

          <Svg
            width="100%"
            height={36}
            viewBox="0 0 400 36"
            preserveAspectRatio="none"
            style={styles.onda}
          >
            <Path d="M0 18 C 110 44, 290 -6, 400 18 L400 36 L0 36 Z" fill={CORES.fundo} />
          </Svg>
        </View>

        <View style={styles.conteudo}>
          {pets.length === 0 ? (
            <View style={styles.vazio}>
              <View style={styles.vazioIlustracoes}>
                <View style={[styles.vazioCirculo, { backgroundColor: CORES.menta }]}>
                  <IlustracaoPet especie="cachorro" tamanho={76} />
                </View>
                <View style={[styles.vazioCirculo, { backgroundColor: CORES.creme, marginLeft: -18 }]}>
                  <IlustracaoPet especie="gato" tamanho={76} />
                </View>
              </View>

              <Text style={styles.vazioTitulo}>Nenhum pet cadastrado ainda</Text>
              <Text style={styles.vazioTexto}>
                Cadastre seu primeiro companheiro para acompanhar a saúde e os cuidados dele.
              </Text>

              <TouchableOpacity
                style={styles.botaoPrincipal}
                onPress={onAdicionar}
                activeOpacity={0.85}
              >
                <MaterialCommunityIcons name="plus" size={20} color={CORES.branco} />
                <Text style={styles.botaoPrincipalTexto}>Cadastrar meu primeiro pet</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {pets.map((pet) => {
                const tipo = identificarEspecie(pet.especie);
                const corFundo = tipo === 'gato' ? CORES.creme : CORES.menta;

                return (
                  <View key={pet.id} style={styles.card}>
                    <View style={styles.cardLinha}>
                      <View style={[styles.petImagem, { backgroundColor: corFundo }]}>
                        <AvatarPet foto={pet.foto} especie={pet.especie} tamanho={84} />
                      </View>

                      <View style={styles.petInformacoes}>
                        <Text style={styles.petNome}>{pet.nome}</Text>
                        <Text style={styles.petEspecie}>
                          {pet.especie}
                          {pet.raca ? ` • ${pet.raca}` : ''}
                        </Text>

                        <View style={styles.etiquetas}>
                          {pet.idade ? (
                            <View style={styles.etiqueta}>
                              <MaterialCommunityIcons name="cake-variant-outline" size={13} color={CORES.primariaEscura} />
                              <Text style={styles.etiquetaTexto}>{pet.idade}</Text>
                            </View>
                          ) : null}

                          <View style={styles.etiqueta}>
                            <MaterialCommunityIcons name="weight-kilogram" size={13} color={CORES.primariaEscura} />
                            <Text style={styles.etiquetaTexto}>{pet.peso} kg</Text>
                          </View>

                          {pet.sexo ? (
                            <View style={styles.etiqueta}>
                              <MaterialCommunityIcons name={iconeSexo(pet.sexo)} size={13} color={CORES.primariaEscura} />
                              <Text style={styles.etiquetaTexto}>{pet.sexo}</Text>
                            </View>
                          ) : null}
                        </View>
                      </View>
                    </View>

                    {pet.observacoes ? (
                      <View style={styles.observacoes}>
                        <MaterialCommunityIcons name="note-text-outline" size={15} color={CORES.textoSuave} />
                        <Text style={styles.observacoesTexto}>{pet.observacoes}</Text>
                      </View>
                    ) : null}

                    <View style={styles.acoes}>
                      <TouchableOpacity
                        style={styles.botaoAcao}
                        onPress={() => onEditar(pet)}
                        activeOpacity={0.8}
                      >
                        <MaterialCommunityIcons name="pencil-outline" size={17} color={CORES.primaria} />
                        <Text style={styles.botaoAcaoTexto}>Editar</Text>
                      </TouchableOpacity>

                      <View style={styles.acoesDivisor} />

                      <TouchableOpacity
                        style={styles.botaoAcao}
                        onPress={() => confirmarExclusao(pet)}
                        activeOpacity={0.8}
                      >
                        <MaterialCommunityIcons name="trash-can-outline" size={17} color={CORES.perigo} />
                        <Text style={[styles.botaoAcaoTexto, { color: CORES.perigo }]}>Excluir</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}

              <TouchableOpacity
                style={styles.botaoPrincipal}
                onPress={onAdicionar}
                activeOpacity={0.85}
              >
                <MaterialCommunityIcons name="plus" size={20} color={CORES.branco} />
                <Text style={styles.botaoPrincipalTexto}>Adicionar novo pet</Text>
              </TouchableOpacity>
            </>
          )}

          <View style={styles.rodape}>
            <Patinha tamanho={16} cor={CORES.primaria} />
            <Text style={styles.rodapeTexto}>PetCare • Cuidado em cada detalhe</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: CORES.fundo },
  conteudoScroll: { paddingBottom: 30 },
  cabecalho: {
    backgroundColor: CORES.primaria,
    paddingTop: 55,
    paddingBottom: 60,
    paddingHorizontal: 22,
    overflow: 'hidden',
  },
  patinhaDecor: { position: 'absolute', opacity: 0.45 },
  cabecalhoLinha: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  cabecalhoTextos: { flex: 1 },
  titulo: { fontSize: 24, fontFamily: FONTES.extraNegrito, color: CORES.branco },
  subtitulo: { fontFamily: FONTES.regular, fontSize: 13, color: CORES.menta, marginTop: 3 },
  botaoIcone: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: CORES.primariaEscura,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoIconeCreme: { backgroundColor: CORES.creme },
  onda: { position: 'absolute', bottom: -1, left: 0, right: 0 },
  conteudo: { paddingHorizontal: 22, marginTop: -24 },
  card: {
    backgroundColor: CORES.branco,
    borderRadius: 22,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: CORES.primariaEscura,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  cardLinha: { flexDirection: 'row', alignItems: 'center' },
  petImagem: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  petInformacoes: { flex: 1, marginLeft: 14 },
  petNome: { fontSize: 19, fontFamily: FONTES.extraNegrito, color: CORES.texto },
  petEspecie: { color: CORES.textoSuave, fontFamily: FONTES.regular, fontSize: 12, marginTop: 2 },
  etiquetas: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  etiqueta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: CORES.fundo,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  etiquetaTexto: { fontSize: 11, fontFamily: FONTES.negrito, color: CORES.primariaEscura },
  observacoes: {
    flexDirection: 'row',
    gap: 6,
    backgroundColor: CORES.creme,
    borderRadius: 12,
    padding: 10,
    marginTop: 14,
  },
  observacoesTexto: { flex: 1, fontFamily: FONTES.regular, fontSize: 12, color: CORES.texto, lineHeight: 17 },
  acoes: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: CORES.borda,
    marginTop: 14,
    paddingTop: 10,
  },
  acoesDivisor: { width: 1, height: 22, backgroundColor: CORES.borda },
  botaoAcao: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  botaoAcaoTexto: { fontSize: 13, fontFamily: FONTES.negrito, color: CORES.primaria },
  botaoPrincipal: {
    height: 54,
    flexDirection: 'row',
    gap: 8,
    backgroundColor: CORES.primariaEscura,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    alignSelf: 'stretch',
  },
  botaoPrincipalTexto: { color: CORES.branco, fontSize: 15, fontFamily: FONTES.extraNegrito },
  vazio: {
    backgroundColor: CORES.branco,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    elevation: 3,
    shadowColor: CORES.primariaEscura,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  vazioIlustracoes: { flexDirection: 'row', marginBottom: 18 },
  vazioCirculo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: CORES.branco,
  },
  vazioTitulo: { fontSize: 18, fontFamily: FONTES.extraNegrito, color: CORES.texto, textAlign: 'center' },
  vazioTexto: {
    fontFamily: FONTES.regular, fontSize: 13,
    color: CORES.textoSuave,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 6,
    marginBottom: 20,
  },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 28,
  },
  rodapeTexto: { color: CORES.textoSuave, fontFamily: FONTES.regular, fontSize: 11 },
});