import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

import type { AlertButton } from 'react-native';
import { Pet, cadastrarPet, editarPet, atualizarFotoPet } from '../services/pets';
import { escolherFoto, apagarFoto, OrigemFoto } from '../services/fotos';
import AvatarPet from '../components/AvatarPet';
import IlustracaoPet, { identificarEspecie } from '../components/IlustracaoPet';
import Patinha from '../components/Patinha';
import { CORES } from '../theme/cores';
import { FONTES } from '../theme/fontes';

type OpcaoEspecie = 'Cachorro' | 'Gato' | 'Outro';
type Unidade = 'anos' | 'meses';
type Sexo = 'Macho' | 'Fêmea';

interface CadastroPetProps {
  usuarioId: number;
  pet?: Pet;
  onVoltar: () => void;
  onPetCadastrado: () => void;
}

const CAMPO_FUNDO = '#FFFAEC';

const OPCOES_ESPECIE: { valor: OpcaoEspecie; ilustracao: string }[] = [
  { valor: 'Cachorro', ilustracao: 'cachorro' },
  { valor: 'Gato', ilustracao: 'gato' },
  { valor: 'Outro', ilustracao: 'outro' },
];

function especieInicial(pet?: Pet): OpcaoEspecie | null {
  if (!pet) return null;
  const tipo = identificarEspecie(pet.especie);
  if (tipo === 'cachorro') return 'Cachorro';
  if (tipo === 'gato') return 'Gato';
  return 'Outro';
}

function idadeInicial(idade?: string): { numero: string; unidade: Unidade } {
  const texto = (idade ?? '').toLowerCase();
  const numero = texto.match(/\d+/)?.[0] ?? '';
  const unidade: Unidade = texto.includes('mes') || texto.includes('mês') ? 'meses' : 'anos';
  return { numero, unidade };
}

function sexoInicial(sexo?: string | null): Sexo | null {
  const s = (sexo ?? '').trim().toLowerCase();
  if (s.startsWith('m')) return 'Macho';
  if (s.startsWith('f')) return 'Fêmea';
  return null;
}

export default function CadastroPet({
  usuarioId,
  pet,
  onVoltar,
  onPetCadastrado,
}: CadastroPetProps) {
  const editando = !!pet;
  const idadeOriginal = idadeInicial(pet?.idade);
  const especieOriginal = especieInicial(pet);

  const [nome, setNome] = useState(pet?.nome ?? '');
  const [especie, setEspecie] = useState<OpcaoEspecie | null>(especieOriginal);
  const [especieOutro, setEspecieOutro] = useState(
    especieOriginal === 'Outro' ? pet?.especie ?? '' : ''
  );
  const [raca, setRaca] = useState(pet?.raca ?? '');
  const [idadeNumero, setIdadeNumero] = useState(idadeOriginal.numero);
  const [idadeUnidade, setIdadeUnidade] = useState<Unidade>(idadeOriginal.unidade);
  const [peso, setPeso] = useState(pet ? String(pet.peso).replace('.', ',') : '');
  const [sexo, setSexo] = useState<Sexo | null>(sexoInicial(pet?.sexo));
  const [observacoes, setObservacoes] = useState(pet?.observacoes ?? '');
  const [salvando, setSalvando] = useState(false);

  const fotoOriginal = pet?.foto ?? null;
  const [foto, setFoto] = useState<string | null>(fotoOriginal);

  async function selecionarFoto(origem: OrigemFoto) {
    try {
      const nova = await escolherFoto(origem);
      if (!nova) return;
      if (foto && foto !== fotoOriginal) apagarFoto(foto);
      setFoto(nova);
    } catch (error) {
      if (error instanceof Error && error.message === 'PERMISSAO_NEGADA') {
        Alert.alert(
          'Permissão necessária',
          origem === 'camera'
            ? 'Permita o acesso à câmera nas configurações do celular para tirar a foto.'
            : 'Permita o acesso às fotos nas configurações do celular para escolher uma imagem.'
        );
      } else {
        console.error('Erro ao escolher foto:', error);
        Alert.alert('Erro', 'Não foi possível carregar a foto.');
      }
    }
  }

  function removerFoto() {
    if (foto && foto !== fotoOriginal) apagarFoto(foto);
    setFoto(null);
  }

  function opcoesFoto() {
    const botoes: AlertButton[] = [
      foto
        ? { text: 'Remover', style: 'destructive', onPress: removerFoto }
        : { text: 'Cancelar', style: 'cancel' },
      { text: 'Galeria', onPress: () => selecionarFoto('galeria') },
      { text: 'Câmera', onPress: () => selecionarFoto('camera') },
    ];
    Alert.alert('Foto do pet', 'De onde você quer pegar a foto?', botoes, { cancelable: true });
  }

  function voltar() {
    if (foto && foto !== fotoOriginal) apagarFoto(foto);
    onVoltar();
  }

  const especieFinal = especie === 'Outro' ? especieOutro.trim() : especie ?? '';

  function textoIdade() {
    const n = parseInt(idadeNumero, 10);
    if (!n) return '';
    if (idadeUnidade === 'meses') return n === 1 ? '1 mês' : `${n} meses`;
    return n === 1 ? '1 ano' : `${n} anos`;
  }

  async function salvar() {
    if (salvando) return;

    if (!nome.trim()) {
      Alert.alert('Atenção', 'Informe o nome do pet.');
      return;
    }

    if (!especieFinal) {
      Alert.alert(
        'Atenção',
        especie === 'Outro' ? 'Informe qual é a espécie do pet.' : 'Escolha a espécie do pet.'
      );
      return;
    }

    const pesoNumero = parseFloat(peso.replace(',', '.'));
    if (!pesoNumero || pesoNumero <= 0 || pesoNumero > 200) {
      Alert.alert('Atenção', 'Informe um peso válido em kg (por exemplo: 4,5).');
      return;
    }

    setSalvando(true);

    try {
      if (editando && pet) {
        await editarPet(
          pet.id,
          usuarioId,
          nome.trim(),
          especieFinal,
          raca.trim(),
          textoIdade(),
          pesoNumero,
          sexo ?? '',
          observacoes.trim()
        );
        atualizarFotoPet(pet.id, usuarioId, foto);
        if (fotoOriginal && fotoOriginal !== foto) apagarFoto(fotoOriginal);
        Alert.alert('Pronto!', `${nome.trim()} foi atualizado.`);
      } else {
        const novoId = await cadastrarPet(
          usuarioId,
          nome.trim(),
          especieFinal,
          raca.trim(),
          textoIdade(),
          pesoNumero,
          sexo ?? '',
          observacoes.trim()
        );
        if (foto) atualizarFotoPet(Number(novoId), usuarioId, foto);
        Alert.alert('Pronto!', `${nome.trim()} foi cadastrado.`);
      }

      onPetCadastrado();
    } catch (error) {
      console.error('Erro ao salvar pet:', error);
      Alert.alert(
        'Erro',
        editando ? 'Não foi possível salvar as alterações.' : 'Não foi possível cadastrar o pet.'
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.conteudoScroll}
      >
        <View style={styles.cabecalho}>
          <View style={[styles.patinhaDecor, { top: 44, right: 26, transform: [{ rotate: '20deg' }] }]}>
            <Patinha tamanho={34} cor={CORES.primariaClara} />
          </View>
          <View style={[styles.patinhaDecor, { top: 150, left: 24, transform: [{ rotate: '-20deg' }] }]}>
            <Patinha tamanho={28} cor={CORES.primariaClara} />
          </View>

          <View style={styles.cabecalhoLinha}>
            <TouchableOpacity style={styles.botaoIcone} onPress={voltar} accessibilityLabel="Voltar">
              <MaterialCommunityIcons name="arrow-left" size={22} color={CORES.branco} />
            </TouchableOpacity>
            <Text style={styles.titulo}>{editando ? 'Editar pet' : 'Novo pet'}</Text>
            <View style={styles.espacoBotao} />
          </View>

          <View style={styles.previa}>
            <TouchableOpacity
              style={styles.previaCirculo}
              onPress={opcoesFoto}
              activeOpacity={0.85}
              accessibilityLabel="Alterar foto do pet"
            >
              <AvatarPet foto={foto} especie={especieFinal} tamanho={102} />
              <View style={styles.cameraSelo}>
                <MaterialCommunityIcons name="camera" size={16} color={CORES.branco} />
              </View>
            </TouchableOpacity>
            <Text style={styles.previaNome}>{nome.trim() || 'Seu pet'}</Text>
            <Text style={styles.previaDica}>{foto ? 'Toque para trocar a foto' : 'Toque para adicionar uma foto'}</Text>
          </View>

          <Svg width="100%" height={36} viewBox="0 0 400 36" preserveAspectRatio="none" style={styles.onda}>
            <Path d="M0 18 C 110 44, 290 -6, 400 18 L400 36 L0 36 Z" fill={CORES.fundo} />
          </Svg>
        </View>

        <View style={styles.conteudo}>
          <View style={styles.card}>
            <Text style={styles.label}>Nome *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: Thor"
              placeholderTextColor={CORES.placeholder}
              value={nome}
              onChangeText={setNome}
              autoCapitalize="words"
            />

            <Text style={styles.label}>Espécie *</Text>
            <View style={styles.opcoesLinha}>
              {OPCOES_ESPECIE.map((opcao) => {
                const ativo = especie === opcao.valor;
                return (
                  <TouchableOpacity
                    key={opcao.valor}
                    style={[styles.opcaoEspecie, ativo && styles.opcaoAtiva]}
                    onPress={() => setEspecie(opcao.valor)}
                    activeOpacity={0.85}
                  >
                    <IlustracaoPet especie={opcao.ilustracao} tamanho={46} />
                    <Text style={[styles.opcaoTexto, ativo && styles.opcaoTextoAtivo]}>
                      {opcao.valor}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {especie === 'Outro' && (
              <TextInput
                style={[styles.input, styles.inputExtra]}
                placeholder="Qual espécie? Ex.: Coelho"
                placeholderTextColor={CORES.placeholder}
                value={especieOutro}
                onChangeText={setEspecieOutro}
                autoCapitalize="sentences"
              />
            )}

            <Text style={styles.label}>Raça</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: Vira-lata, Persa..."
              placeholderTextColor={CORES.placeholder}
              value={raca}
              onChangeText={setRaca}
              autoCapitalize="words"
            />

            <Text style={styles.label}>Idade</Text>
            <View style={styles.linha}>
              <TextInput
                style={[styles.input, styles.inputIdade]}
                placeholder="Ex.: 3"
                placeholderTextColor={CORES.placeholder}
                value={idadeNumero}
                onChangeText={(texto) => setIdadeNumero(texto.replace(/[^0-9]/g, '').slice(0, 2))}
                keyboardType="number-pad"
              />
              {(['anos', 'meses'] as Unidade[]).map((unidade) => {
                const ativo = idadeUnidade === unidade;
                return (
                  <TouchableOpacity
                    key={unidade}
                    style={[styles.chip, ativo && styles.chipAtivo]}
                    onPress={() => setIdadeUnidade(unidade)}
                    activeOpacity={0.85}
                  >
                    <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>{unidade}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>Peso (kg) *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: 4,5"
              placeholderTextColor={CORES.placeholder}
              value={peso}
              onChangeText={(texto) => setPeso(texto.replace(/[^0-9.,]/g, '').slice(0, 6))}
              keyboardType="decimal-pad"
            />

            <Text style={styles.label}>Sexo</Text>
            <View style={styles.linha}>
              {(['Macho', 'Fêmea'] as Sexo[]).map((opcao) => {
                const ativo = sexo === opcao;
                return (
                  <TouchableOpacity
                    key={opcao}
                    style={[styles.chip, styles.chipSexo, ativo && styles.chipAtivo]}
                    onPress={() => setSexo(ativo ? null : opcao)}
                    activeOpacity={0.85}
                  >
                    <MaterialCommunityIcons
                      name={opcao === 'Macho' ? 'gender-male' : 'gender-female'}
                      size={18}
                      color={ativo ? CORES.branco : CORES.primariaEscura}
                    />
                    <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>{opcao}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>Observações</Text>
            <TextInput
              style={[styles.input, styles.inputObservacoes]}
              placeholder="Alergias, temperamento, cuidados especiais..."
              placeholderTextColor={CORES.placeholder}
              value={observacoes}
              onChangeText={setObservacoes}
              multiline
              textAlignVertical="top"
            />
          </View>

          <TouchableOpacity
            style={[styles.botao, salvando && styles.botaoDesabilitado]}
            onPress={salvar}
            disabled={salvando}
            activeOpacity={0.85}
          >
            {salvando ? (
              <ActivityIndicator color={CORES.branco} />
            ) : (
              <>
                <MaterialCommunityIcons name="check" size={20} color={CORES.branco} />
                <Text style={styles.botaoTexto}>
                  {editando ? 'Salvar alterações' : 'Cadastrar pet'}
                </Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelar} onPress={voltar}>
            <Text style={styles.cancelarTexto}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: CORES.fundo },
  conteudoScroll: { paddingBottom: 30 },
  cabecalho: {
    backgroundColor: CORES.primaria,
    paddingTop: 55,
    paddingBottom: 70,
    paddingHorizontal: 22,
    overflow: 'hidden',
  },
  patinhaDecor: { position: 'absolute', opacity: 0.4 },
  cabecalhoLinha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  botaoIcone: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: CORES.primariaEscura,
    alignItems: 'center',
    justifyContent: 'center',
  },
  espacoBotao: { width: 44 },
  titulo: { fontFamily: FONTES.extraNegrito, fontSize: 20, color: CORES.branco },
  previa: { alignItems: 'center', marginTop: 14 },
  previaCirculo: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: CORES.creme,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: CORES.primariaClara,
  },
  previaNome: { fontFamily: FONTES.negrito, fontSize: 17, color: CORES.branco, marginTop: 8 },
  cameraSelo: { position: 'absolute', right: 0, bottom: 2, width: 32, height: 32, borderRadius: 16, backgroundColor: CORES.primariaEscura, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: CORES.branco },
  previaDica: { fontFamily: FONTES.regular, fontSize: 11, color: CORES.menta, marginTop: 2 },
  onda: { position: 'absolute', bottom: -1, left: 0, right: 0 },
  conteudo: { paddingHorizontal: 22, marginTop: -36 },
  card: {
    backgroundColor: CORES.branco,
    borderRadius: 24,
    padding: 20,
    elevation: 5,
    shadowColor: CORES.primariaEscura,
    shadowOpacity: 0.1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
  },
  label: {
    fontFamily: FONTES.seminegrito,
    fontSize: 13,
    color: CORES.texto,
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    height: 50,
    backgroundColor: CAMPO_FUNDO,
    borderWidth: 1.5,
    borderColor: CORES.cremeEscuro,
    borderRadius: 14,
    paddingHorizontal: 14,
    fontFamily: FONTES.regular,
    fontSize: 14,
    color: CORES.texto,
  },
  inputExtra: { marginTop: 10 },
  inputIdade: { flex: 1 },
  inputObservacoes: { height: 96, paddingTop: 12 },
  opcoesLinha: { flexDirection: 'row', gap: 10 },
  opcaoEspecie: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: CORES.borda,
    backgroundColor: CORES.branco,
    gap: 4,
  },
  opcaoAtiva: { borderColor: CORES.primaria, backgroundColor: CORES.creme },
  opcaoTexto: { fontFamily: FONTES.seminegrito, fontSize: 12, color: CORES.textoSuave },
  opcaoTextoAtivo: { color: CORES.primariaEscura },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chip: {
    height: 50,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: CORES.borda,
    backgroundColor: CORES.branco,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  chipSexo: { flex: 1 },
  chipAtivo: { backgroundColor: CORES.primariaEscura, borderColor: CORES.primariaEscura },
  chipTexto: { fontFamily: FONTES.seminegrito, fontSize: 13, color: CORES.primariaEscura },
  chipTextoAtivo: { color: CORES.branco },
  botao: {
    height: 54,
    flexDirection: 'row',
    gap: 8,
    backgroundColor: CORES.primariaEscura,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    elevation: 4,
    shadowColor: CORES.primariaEscura,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  botaoDesabilitado: { opacity: 0.6 },
  botaoTexto: { fontFamily: FONTES.negrito, fontSize: 15, color: CORES.branco },
  cancelar: { alignItems: 'center', paddingVertical: 14 },
  cancelarTexto: { fontFamily: FONTES.seminegrito, fontSize: 14, color: CORES.textoSuave },
});