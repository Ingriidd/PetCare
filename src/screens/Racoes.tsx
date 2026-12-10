import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, StatusBar, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

import { Pet, listarPets } from '../services/pets';
import {
  Racao,
  CompraRacao,
  DadosRacao,
  DadosCompra,
  StatusRacao,
  listarRacoes,
  cadastrarRacao,
  editarRacao,
  excluirRacao,
  abrirPacoteNovo,
  listarCompras,
  registrarCompra,
  excluirCompra,
  previsaoTermino,
  resumoPrecos,
  precoPorKg,
  formatarReais,
} from '../services/racoes';
import { formatarData } from '../utils/datas';
import AvatarPet from '../components/AvatarPet';
import IlustracaoPet from '../components/IlustracaoPet';
import Patinha from '../components/Patinha';
import FormRacao from './FormRacao';
import FormCompra from './FormCompra';
import { CORES } from '../theme/cores';
import { FONTES } from '../theme/fontes';

interface RacoesProps {
  usuarioId: number;
  onVoltar: () => void;
  onAbrirPets: () => void;
}

type Formulario = { tipo: 'racao'; racao?: Racao } | { tipo: 'compra'; racao: Racao } | null;

const CORES_STATUS: Record<StatusRacao, { fundo: string; texto: string }> = {
  ok: { fundo: '#DDF1EC', texto: CORES.primariaEscura },
  acabando: { fundo: CORES.creme, texto: '#8A6A12' },
  acabou: { fundo: '#FBE4E3', texto: CORES.perigo },
  sem_dados: { fundo: CORES.fundo, texto: CORES.textoSuave },
};

function textoPrevisao(racao: Racao): { status: StatusRacao; texto: string } {
  const p = previsaoTermino(racao);
  if (p.status === 'sem_dados' || p.diasRestantes === null || !p.dataFim) {
    return { status: 'sem_dados', texto: 'Toque em "Pacote novo" quando abrir um pacote' };
  }
  if (p.status === 'acabou') return { status: p.status, texto: `Acabou em ${formatarData(p.dataFim)}` };
  if (p.diasRestantes === 0) return { status: p.status, texto: 'Acaba hoje' };
  if (p.status === 'acabando') {
    return {
      status: p.status,
      texto: `Acaba em ${p.diasRestantes} ${p.diasRestantes === 1 ? 'dia' : 'dias'} (${formatarData(p.dataFim)})`,
    };
  }
  return { status: p.status, texto: `Dura até ${formatarData(p.dataFim)} (faltam ${p.diasRestantes} dias)` };
}

export default function Racoes({ usuarioId, onVoltar, onAbrirPets }: RacoesProps) {
  const [pets, setPets] = useState<Pet[]>([]);
  const [petId, setPetId] = useState<number | null>(null);
  const [racoes, setRacoes] = useState<Racao[]>([]);
  const [compras, setCompras] = useState<Record<number, CompraRacao[]>>({});
  const [expandida, setExpandida] = useState<number | null>(null);
  const [formulario, setFormulario] = useState<Formulario>(null);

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

  const carregar = useCallback(() => {
    if (petId === null) {
      setRacoes([]);
      return;
    }
    try {
      const lista = listarRacoes(petId, usuarioId);
      const mapa: Record<number, CompraRacao[]> = {};
      for (const r of lista) mapa[r.id] = listarCompras(r.id, usuarioId);
      setRacoes(lista);
      setCompras(mapa);
    } catch (error) {
      console.error('Erro ao carregar rações:', error);
      Alert.alert('Erro', 'Não foi possível carregar as rações.');
    }
  }, [petId, usuarioId]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const petAtual = pets.find((p) => p.id === petId);

  function salvarRacao(dados: DadosRacao) {
    if (petId === null || formulario?.tipo !== 'racao') return;
    try {
      if (formulario.racao) {
        editarRacao(formulario.racao.id, usuarioId, dados);
      } else {
        cadastrarRacao(petId, usuarioId, dados);
      }
      setFormulario(null);
      carregar();
    } catch (error) {
      console.error('Erro ao salvar ração:', error);
      Alert.alert('Erro', 'Não foi possível salvar a ração.');
    }
  }

  function salvarCompra(dados: DadosCompra, abrirAgora: boolean) {
    if (formulario?.tipo !== 'compra') return;
    try {
      registrarCompra(formulario.racao.id, usuarioId, dados);
      if (abrirAgora) abrirPacoteNovo(formulario.racao.id, usuarioId, dados.data);
      setFormulario(null);
      carregar();
    } catch (error) {
      console.error('Erro ao registrar compra:', error);
      Alert.alert('Erro', 'Não foi possível registrar a compra.');
    }
  }

  function confirmarPacoteNovo(racao: Racao) {
    Alert.alert('Pacote novo', `Marcar que um pacote novo de ${racao.nome} foi aberto hoje?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Confirmar',
        onPress: () => {
          try {
            abrirPacoteNovo(racao.id, usuarioId);
            carregar();
          } catch (error) {
            console.error('Erro ao abrir pacote:', error);
            Alert.alert('Erro', 'Não foi possível atualizar o pacote.');
          }
        },
      },
    ]);
  }

  function confirmarExclusao(racao: Racao) {
    Alert.alert('Excluir ração', `Excluir ${racao.nome} e todo o histórico de compras?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => {
          try {
            excluirRacao(racao.id, usuarioId);
            carregar();
          } catch (error) {
            console.error('Erro ao excluir ração:', error);
            Alert.alert('Erro', 'Não foi possível excluir a ração.');
          }
        },
      },
    ]);
  }

  function confirmarExclusaoCompra(compra: CompraRacao) {
    Alert.alert('Excluir compra', `Excluir a compra de ${formatarData(compra.data)} em ${compra.loja}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => {
          try {
            excluirCompra(compra.id, usuarioId);
            carregar();
          } catch (error) {
            console.error('Erro ao excluir compra:', error);
            Alert.alert('Erro', 'Não foi possível excluir a compra.');
          }
        },
      },
    ]);
  }

  if (formulario?.tipo === 'racao' && petAtual) {
    return (
      <FormRacao
        petNome={petAtual.nome}
        racao={formulario.racao}
        onCancelar={() => setFormulario(null)}
        onSalvar={salvarRacao}
      />
    );
  }

  if (formulario?.tipo === 'compra') {
    return <FormCompra racao={formulario.racao} onCancelar={() => setFormulario(null)} onSalvar={salvarCompra} />;
  }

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
              <Text style={styles.titulo}>Controle de ração</Text>
              <Text style={styles.subtitulo}>Consumo, previsão e preços</Text>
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
              <Text style={styles.vazioTexto}>A ração fica ligada a cada pet. Cadastre seu companheiro para começar.</Text>
              <TouchableOpacity style={styles.botaoPrincipal} onPress={onAbrirPets} activeOpacity={0.85}>
                <MaterialCommunityIcons name="paw" size={20} color={CORES.branco} />
                <Text style={styles.botaoPrincipalTexto}>Ir para Meus pets</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.petsLinha}>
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

              {racoes.length === 0 ? (
                <View style={[styles.vazio, { marginTop: 14 }]}>
                  <View style={styles.vazioIcone}>
                    <MaterialCommunityIcons name="food-drumstick-outline" size={34} color={CORES.primaria} />
                  </View>
                  <Text style={styles.vazioTitulo}>Nenhuma ração cadastrada</Text>
                  <Text style={styles.vazioTexto}>
                    Cadastre a ração de {petAtual?.nome ?? 'seu pet'} para saber quando vai acabar e onde é mais barata.
                  </Text>
                </View>
              ) : (
                racoes.map((racao) => {
                  const previsao = textoPrevisao(racao);
                  const cores = CORES_STATUS[previsao.status];
                  const listaCompras = compras[racao.id] ?? [];
                  const resumo = resumoPrecos(listaCompras);
                  const aberta = expandida === racao.id;
                  return (
                    <View key={racao.id} style={styles.card}>
                      <View style={styles.cardLinha}>
                        <View style={styles.cardIcone}>
                          <MaterialCommunityIcons name="food-drumstick-outline" size={22} color={CORES.primariaEscura} />
                        </View>
                        <View style={styles.cardTextos}>
                          <Text style={styles.racaoNome}>{racao.nome}</Text>
                          <Text style={styles.racaoInfo}>
                            Pacote de {String(racao.tamanho_kg).replace('.', ',')} kg • {racao.consumo_diario_g} g por dia
                          </Text>
                        </View>
                      </View>

                      <View style={[styles.selo, { backgroundColor: cores.fundo }]}>
                        <Text style={[styles.seloTexto, { color: cores.texto }]}>{previsao.texto}</Text>
                      </View>

                      <View style={styles.precos}>
                        {resumo.quantidade === 0 ? (
                          <Text style={styles.precoVazio}>Nenhuma compra registrada ainda.</Text>
                        ) : (
                          <>
                            <View style={styles.precoItem}>
                              <Text style={styles.precoRotulo}>Último</Text>
                              <Text style={styles.precoValor}>{formatarReais(resumo.ultimoPrecoKg ?? 0)}/kg</Text>
                            </View>
                            <View style={styles.precoItem}>
                              <Text style={styles.precoRotulo}>Menor</Text>
                              <Text style={[styles.precoValor, { color: CORES.primaria }]}>
                                {formatarReais(resumo.menorPrecoKg ?? 0)}/kg
                              </Text>
                              <Text style={styles.precoLoja} numberOfLines={1}>{resumo.lojaMaisBarata}</Text>
                            </View>
                            <View style={styles.precoItem}>
                              <Text style={styles.precoRotulo}>Média</Text>
                              <Text style={styles.precoValor}>{formatarReais(resumo.mediaPrecoKg ?? 0)}/kg</Text>
                            </View>
                          </>
                        )}
                      </View>

                      {listaCompras.length > 0 && (
                        <TouchableOpacity style={styles.verCompras} onPress={() => setExpandida(aberta ? null : racao.id)}>
                          <Text style={styles.verComprasTexto}>
                            {aberta ? 'Ocultar compras' : `Ver compras (${listaCompras.length})`}
                          </Text>
                          <MaterialCommunityIcons name={aberta ? 'chevron-up' : 'chevron-down'} size={18} color={CORES.primaria} />
                        </TouchableOpacity>
                      )}

                      {aberta &&
                        listaCompras.map((compra) => (
                          <View key={compra.id} style={styles.compra}>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.compraLoja}>{compra.loja}</Text>
                              <Text style={styles.compraInfo}>
                                {formatarData(compra.data)} • {formatarReais(compra.preco)} •{' '}
                                {String(compra.tamanho_kg).replace('.', ',')} kg • {formatarReais(precoPorKg(compra))}/kg
                              </Text>
                            </View>
                            <TouchableOpacity onPress={() => confirmarExclusaoCompra(compra)} accessibilityLabel="Excluir compra">
                              <MaterialCommunityIcons name="trash-can-outline" size={18} color={CORES.perigo} />
                            </TouchableOpacity>
                          </View>
                        ))}

                      <View style={styles.acoes}>
                        <TouchableOpacity style={styles.botaoAcao} onPress={() => confirmarPacoteNovo(racao)}>
                          <MaterialCommunityIcons name="package-variant" size={18} color={CORES.primaria} />
                          <Text style={styles.botaoAcaoTexto}>Pacote novo</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.botaoAcao} onPress={() => setFormulario({ tipo: 'compra', racao })}>
                          <MaterialCommunityIcons name="cart-outline" size={18} color={CORES.primaria} />
                          <Text style={styles.botaoAcaoTexto}>Compra</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.botaoAcao} onPress={() => setFormulario({ tipo: 'racao', racao })}>
                          <MaterialCommunityIcons name="pencil-outline" size={18} color={CORES.primaria} />
                          <Text style={styles.botaoAcaoTexto}>Editar</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.botaoAcao} onPress={() => confirmarExclusao(racao)}>
                          <MaterialCommunityIcons name="trash-can-outline" size={18} color={CORES.perigo} />
                          <Text style={[styles.botaoAcaoTexto, { color: CORES.perigo }]}>Excluir</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })
              )}

              <TouchableOpacity
                style={styles.botaoPrincipal}
                onPress={() => setFormulario({ tipo: 'racao' })}
                activeOpacity={0.85}
              >
                <MaterialCommunityIcons name="plus" size={20} color={CORES.branco} />
                <Text style={styles.botaoPrincipalTexto}>Cadastrar ração</Text>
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
  titulo: { fontFamily: FONTES.extraNegrito, fontSize: 22, color: CORES.branco },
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
  card: {
    backgroundColor: CORES.branco,
    borderRadius: 20,
    padding: 16,
    marginTop: 14,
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
    backgroundColor: CORES.creme,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTextos: { flex: 1 },
  racaoNome: { fontFamily: FONTES.extraNegrito, fontSize: 16, color: CORES.texto },
  racaoInfo: { fontFamily: FONTES.regular, fontSize: 12, color: CORES.textoSuave },
  selo: { alignSelf: 'flex-start', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4, marginTop: 12 },
  seloTexto: { fontFamily: FONTES.seminegrito, fontSize: 12 },
  precos: {
    flexDirection: 'row',
    backgroundColor: CORES.fundo,
    borderRadius: 14,
    padding: 10,
    marginTop: 12,
  },
  precoVazio: { fontFamily: FONTES.regular, fontSize: 12, color: CORES.textoSuave },
  precoItem: { flex: 1, alignItems: 'center' },
  precoRotulo: { fontFamily: FONTES.media, fontSize: 11, color: CORES.textoSuave },
  precoValor: { fontFamily: FONTES.extraNegrito, fontSize: 13, color: CORES.texto },
  precoLoja: { fontFamily: FONTES.regular, fontSize: 10, color: CORES.textoSuave, maxWidth: 90 },
  verCompras: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10 },
  verComprasTexto: { fontFamily: FONTES.seminegrito, fontSize: 13, color: CORES.primaria },
  compra: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: CORES.borda,
    paddingVertical: 8,
  },
  compraLoja: { fontFamily: FONTES.seminegrito, fontSize: 13, color: CORES.texto },
  compraInfo: { fontFamily: FONTES.regular, fontSize: 11, color: CORES.textoSuave },
  acoes: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: CORES.borda,
    marginTop: 12,
    paddingTop: 8,
  },
  botaoAcao: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 4 },
  botaoAcaoTexto: { fontFamily: FONTES.seminegrito, fontSize: 11, color: CORES.primaria },
  vazio: {
    backgroundColor: CORES.branco,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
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
    marginTop: 16,
    alignSelf: 'stretch',
  },
  botaoPrincipalTexto: { fontFamily: FONTES.negrito, fontSize: 15, color: CORES.branco },
});