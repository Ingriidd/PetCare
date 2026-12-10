import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, StatusBar, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

import { Pet, listarPets } from '../services/pets';
import {
  Medicamento,
  DadosMedicamento,
  listarMedicamentos,
  cadastrarMedicamento,
  editarMedicamento,
  excluirMedicamento,
} from '../services/medicamentos';
import { formatarData, statusMedicamento, StatusMedicamento } from '../utils/datas';
import AvatarPet from '../components/AvatarPet';
import IlustracaoPet from '../components/IlustracaoPet';
import Patinha from '../components/Patinha';
import FormMedicamento from './FormMedicamento';
import { CORES } from '../theme/cores';
import { FONTES } from '../theme/fontes';

interface MedicamentosProps {
  usuarioId: number;
  onVoltar: () => void;
  onAbrirPets: () => void;
}

const CORES_STATUS: Record<StatusMedicamento, { fundo: string; texto: string; icone: string }> = {
  em_uso: { fundo: '#DDF1EC', texto: CORES.primariaEscura, icone: CORES.primaria },
  terminando: { fundo: CORES.creme, texto: '#8A6A12', icone: '#C99A1E' },
  finalizado: { fundo: CORES.fundo, texto: CORES.textoSuave, icone: CORES.textoSuave },
  futuro: { fundo: '#E3EEF7', texto: '#2F5A7A', icone: '#2F5A7A' },
};

export default function Medicamentos({ usuarioId, onVoltar, onAbrirPets }: MedicamentosProps) {
  const [pets, setPets] = useState<Pet[]>([]);
  const [petId, setPetId] = useState<number | null>(null);
  const [vacinas, setVacinas] = useState<Medicamento[]>([]);
  const [formulario, setFormulario] = useState<{ aberto: boolean; medicamento?: Medicamento }>({ aberto: false });

  useEffect(() => {
    try {
      const lista = listarPets(usuarioId);
      setPets(lista);
      if (lista.length > 0) setPetId(lista[0].id);
    } catch (error) {
      console.error('Erro ao carregar pets:', error);
      Alert.alert('Erro', 'Não foi possível carregar seus pets.');
    }
  }, [usuarioId]);

  const carregarMedicamentos = useCallback(() => {
    if (petId === null) {
      setVacinas([]);
      return;
    }
    try {
      setVacinas(listarMedicamentos(petId, usuarioId));
    } catch (error) {
      console.error('Erro ao carregar medicamentos:', error);
      Alert.alert('Erro', 'Não foi possível carregar os medicamentos.');
    }
  }, [petId, usuarioId]);

  useEffect(() => {
    carregarMedicamentos();
  }, [carregarMedicamentos]);

  const petAtual = pets.find((p) => p.id === petId);

  function salvar(dados: DadosMedicamento) {
    if (petId === null) return;
    try {
      if (formulario.medicamento) {
        editarMedicamento(formulario.medicamento.id, usuarioId, dados);
      } else {
        cadastrarMedicamento(petId, usuarioId, dados);
      }
      setFormulario({ aberto: false });
      carregarMedicamentos();
    } catch (error) {
      console.error('Erro ao salvar medicamento:', error);
      Alert.alert('Erro', 'Não foi possível salvar o medicamento.');
    }
  }

  function confirmarExclusao(vacina: Medicamento) {
    Alert.alert('Excluir medicamento', `Deseja excluir o registro de ${vacina.nome}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => {
          try {
            excluirMedicamento(vacina.id, usuarioId);
            carregarMedicamentos();
          } catch (error) {
            console.error('Erro ao excluir medicamento:', error);
            Alert.alert('Erro', 'Não foi possível excluir o medicamento.');
          }
        },
      },
    ]);
  }

  if (formulario.aberto && petAtual) {
    return (
      <FormMedicamento
        petNome={petAtual.nome}
        medicamento={formulario.medicamento}
        onCancelar={() => setFormulario({ aberto: false })}
        onSalvar={salvar}
      />
    );
  }

  const atrasadas = vacinas.filter((v) => statusMedicamento(v.data_inicio, v.data_fim).status === 'finalizado').length;
  const proximas = vacinas.length - atrasadas;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.conteudoScroll}>
        <View style={styles.cabecalho}>
          <View style={[styles.patinhaDecor, { top: 40, right: 30, transform: [{ rotate: '20deg' }] }]}>
            <Patinha tamanho={40} cor={CORES.primariaClara} />
          </View>

          <View style={styles.cabecalhoLinha}>
            <TouchableOpacity style={styles.botaoIcone} onPress={onVoltar} accessibilityLabel="Voltar">
              <MaterialCommunityIcons name="arrow-left" size={22} color={CORES.branco} />
            </TouchableOpacity>
            <View style={styles.cabecalhoTextos}>
              <Text style={styles.titulo}>Medicamentos</Text>
              <Text style={styles.subtitulo}>Tratamentos e cuidados</Text>
            </View>
          </View>

          <Svg width="100%" height={36} viewBox="0 0 400 36" preserveAspectRatio="none" style={styles.onda}>
            <Path d="M0 18 C 110 44, 290 -6, 400 18 L400 36 L0 36 Z" fill={CORES.fundo} />
          </Svg>
        </View>

        <View style={styles.conteudo}>
          {pets.length === 0 ? (
            <View style={styles.vazio}>
              <View style={styles.vazioIlustracoes}>
                <IlustracaoPet especie="cachorro" tamanho={70} />
                <IlustracaoPet especie="gato" tamanho={70} />
              </View>
              <Text style={styles.vazioTitulo}>Cadastre um pet primeiro</Text>
              <Text style={styles.vazioTexto}>
                Os medicamentos ficam ligados a cada pet. Cadastre seu companheiro para começar.
              </Text>
              <TouchableOpacity style={styles.botaoPrincipal} onPress={onAbrirPets} activeOpacity={0.85}>
                <MaterialCommunityIcons name="paw" size={20} color={CORES.branco} />
                <Text style={styles.botaoPrincipalTexto}>Ir para Meus pets</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.petsLinha}
              >
                {pets.map((pet) => {
                  const ativo = pet.id === petId;
                  return (
                    <TouchableOpacity
                      key={pet.id}
                      style={[styles.petChip, ativo && styles.petChipAtivo]}
                      onPress={() => setPetId(pet.id)}
                      activeOpacity={0.85}
                    >
                      <View style={styles.petChipAvatar}>
                        <AvatarPet foto={pet.foto} especie={pet.especie} tamanho={34} />
                      </View>
                      <Text style={[styles.petChipTexto, ativo && styles.petChipTextoAtivo]}>{pet.nome}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <View style={styles.resumo}>
                <View style={styles.resumoItem}>
                  <Text style={styles.resumoNumero}>{vacinas.length}</Text>
                  <Text style={styles.resumoTexto}>Registradas</Text>
                </View>
                <View style={styles.resumoItem}>
                  <Text style={styles.resumoNumero}>{proximas}</Text>
                  <Text style={styles.resumoTexto}>Em uso</Text>
                </View>
                <View style={styles.resumoItem}>
                  <Text style={styles.resumoNumero}>{atrasadas}</Text>
                  <Text style={styles.resumoTexto}>Finalizados</Text>
                </View>
              </View>

              {vacinas.length === 0 ? (
                <View style={styles.vazio}>
                  <View style={styles.vazioIcone}>
                    <MaterialCommunityIcons name="pill" size={34} color={CORES.primaria} />
                  </View>
                  <Text style={styles.vazioTitulo}>Nenhum medicamento registrado</Text>
                  <Text style={styles.vazioTexto}>
                    Registre os medicamentos de {petAtual?.nome ?? 'seu pet'} para acompanhar o tratamento.
                  </Text>
                </View>
              ) : (
                vacinas.map((vacina) => {
                  const situacao = statusMedicamento(vacina.data_inicio, vacina.data_fim);
                  const cores = CORES_STATUS[situacao.status];
                  return (
                    <View key={vacina.id} style={styles.card}>
                      <View style={styles.cardLinha}>
                        <View style={[styles.cardIcone, { backgroundColor: cores.fundo }]}>
                          <MaterialCommunityIcons name="pill" size={22} color={cores.icone} />
                        </View>
                        <View style={styles.cardTextos}>
                          <Text style={styles.vacinaNome}>{vacina.nome}</Text>
                          <Text style={styles.vacinaInfo}>{[vacina.dosagem, vacina.frequencia].filter(Boolean).join(' • ') || 'Sem dosagem informada'}</Text>
                          <Text style={styles.vacinaInfo}>Início em {formatarData(vacina.data_inicio)}</Text>
                        </View>
                      </View>

                      <View style={[styles.selo, { backgroundColor: cores.fundo }]}>
                        <Text style={[styles.seloTexto, { color: cores.texto }]}>{situacao.texto}</Text>
                      </View>

                      {vacina.observacoes ? (
                        <Text style={styles.observacoes}>{vacina.observacoes}</Text>
                      ) : null}

                      <View style={styles.acoes}>
                        <TouchableOpacity
                          style={styles.botaoAcao}
                          onPress={() => setFormulario({ aberto: true, medicamento: vacina })}
                        >
                          <MaterialCommunityIcons name="pencil-outline" size={17} color={CORES.primaria} />
                          <Text style={styles.botaoAcaoTexto}>Editar</Text>
                        </TouchableOpacity>
                        <View style={styles.acoesDivisor} />
                        <TouchableOpacity style={styles.botaoAcao} onPress={() => confirmarExclusao(vacina)}>
                          <MaterialCommunityIcons name="trash-can-outline" size={17} color={CORES.perigo} />
                          <Text style={[styles.botaoAcaoTexto, { color: CORES.perigo }]}>Excluir</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })
              )}

              <TouchableOpacity
                style={styles.botaoPrincipal}
                onPress={() => setFormulario({ aberto: true })}
                activeOpacity={0.85}
              >
                <MaterialCommunityIcons name="plus" size={20} color={CORES.branco} />
                <Text style={styles.botaoPrincipalTexto}>Registrar medicamento</Text>
              </TouchableOpacity>
            </>
          )}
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
  botaoIcone: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: CORES.primariaEscura,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titulo: { fontFamily: FONTES.extraNegrito, fontSize: 24, color: CORES.branco },
  subtitulo: { fontFamily: FONTES.regular, fontSize: 13, color: CORES.menta },
  onda: { position: 'absolute', bottom: -1, left: 0, right: 0 },
  conteudo: { paddingHorizontal: 22, marginTop: -26 },
  petsLinha: { gap: 8, paddingBottom: 4 },
  petChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: CORES.branco,
    borderRadius: 24,
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 14,
    borderWidth: 2,
    borderColor: CORES.branco,
    elevation: 2,
  },
  petChipAtivo: { borderColor: CORES.primaria, backgroundColor: CORES.creme },
  petChipAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: CORES.menta,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  petChipTexto: { fontFamily: FONTES.seminegrito, fontSize: 13, color: CORES.textoSuave },
  petChipTextoAtivo: { color: CORES.primariaEscura },
  resumo: {
    flexDirection: 'row',
    backgroundColor: CORES.branco,
    borderRadius: 20,
    paddingVertical: 14,
    marginTop: 14,
    marginBottom: 16,
    elevation: 2,
  },
  resumoItem: { flex: 1, alignItems: 'center' },
  resumoNumero: { fontFamily: FONTES.extraNegrito, fontSize: 22, color: CORES.primariaEscura },
  resumoTexto: { fontFamily: FONTES.regular, fontSize: 11, color: CORES.textoSuave },
  card: {
    backgroundColor: CORES.branco,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    elevation: 3,
    shadowColor: CORES.primariaEscura,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  cardLinha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardIcone: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTextos: { flex: 1 },
  vacinaNome: { fontFamily: FONTES.extraNegrito, fontSize: 16, color: CORES.texto },
  vacinaInfo: { fontFamily: FONTES.regular, fontSize: 12, color: CORES.textoSuave },
  selo: {
    alignSelf: 'flex-start',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 12,
  },
  seloTexto: { fontFamily: FONTES.seminegrito, fontSize: 12 },
  observacoes: {
    fontFamily: FONTES.regular,
    fontSize: 12,
    color: CORES.texto,
    backgroundColor: CORES.fundo,
    borderRadius: 10,
    padding: 10,
    marginTop: 10,
  },
  acoes: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: CORES.borda,
    marginTop: 12,
    paddingTop: 8,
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
  botaoAcaoTexto: { fontFamily: FONTES.seminegrito, fontSize: 13, color: CORES.primaria },
  vazio: {
    backgroundColor: CORES.branco,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginBottom: 14,
    elevation: 3,
  },
  vazioIlustracoes: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  vazioIcone: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: CORES.menta,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  vazioTitulo: { fontFamily: FONTES.extraNegrito, fontSize: 17, color: CORES.texto, textAlign: 'center' },
  vazioTexto: {
    fontFamily: FONTES.regular,
    fontSize: 13,
    color: CORES.textoSuave,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 6,
  },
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
  botaoPrincipalTexto: { fontFamily: FONTES.negrito, fontSize: 15, color: CORES.branco },
});