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
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { Racao, DadosRacao } from '../services/racoes';
import { paraISO, deISO, formatarData } from '../utils/datas';
import { CORES } from '../theme/cores';
import { FONTES } from '../theme/fontes';

const TAMANHOS = [1, 3, 7.5, 10, 15, 20];
const CAMPO_FUNDO = '#FFFAEC';

function numero(texto: string): number {
  return parseFloat(texto.replace(',', '.'));
}

function textoNumero(valor?: number): string {
  return valor === undefined ? '' : String(valor).replace('.', ',');
}

interface FormRacaoProps {
  petNome: string;
  racao?: Racao;
  onCancelar: () => void;
  onSalvar: (dados: DadosRacao) => void;
}

export default function FormRacao({ petNome, racao, onCancelar, onSalvar }: FormRacaoProps) {
  const [nome, setNome] = useState(racao?.nome ?? '');
  const [tamanho, setTamanho] = useState(textoNumero(racao?.tamanho_kg));
  const [consumo, setConsumo] = useState(textoNumero(racao?.consumo_diario_g));
  const [dataAbertura, setDataAbertura] = useState<string | null>(racao?.data_abertura ?? null);
  const [observacoes, setObservacoes] = useState(racao?.observacoes ?? '');
  const [mostrarCalendario, setMostrarCalendario] = useState(false);

  function aoEscolherData(evento: DateTimePickerEvent, data?: Date) {
    setMostrarCalendario(false);
    if (evento.type === 'set' && data) setDataAbertura(paraISO(data));
  }

  function salvar() {
    const tamanhoKg = numero(tamanho);
    const consumoDiarioG = numero(consumo);
    if (!nome.trim()) {
      Alert.alert('Atenção', 'Informe o nome ou a marca da ração.');
      return;
    }
    if (!tamanhoKg || tamanhoKg <= 0 || tamanhoKg > 50) {
      Alert.alert('Atenção', 'Informe o tamanho do pacote em kg (por exemplo: 10 ou 7,5).');
      return;
    }
    if (!consumoDiarioG || consumoDiarioG <= 0 || consumoDiarioG > 5000) {
      Alert.alert('Atenção', 'Informe o consumo diário em gramas (por exemplo: 250).');
      return;
    }
    onSalvar({ nome, tamanhoKg, consumoDiarioG, dataAbertura, observacoes });
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="light-content" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.conteudoScroll}>
        <View style={styles.cabecalho}>
          <View style={styles.cabecalhoLinha}>
            <TouchableOpacity style={styles.botaoIcone} onPress={onCancelar} accessibilityLabel="Voltar">
              <MaterialCommunityIcons name="arrow-left" size={22} color={CORES.branco} />
            </TouchableOpacity>
            <View style={styles.cabecalhoTextos}>
              <Text style={styles.titulo}>{racao ? 'Editar ração' : 'Nova ração'}</Text>
              <Text style={styles.subtitulo}>Pet: {petNome}</Text>
            </View>
          </View>
          <Svg width="100%" height={36} viewBox="0 0 400 36" preserveAspectRatio="none" style={styles.onda}>
            <Path d="M0 18 C 110 44, 290 -6, 400 18 L400 36 L0 36 Z" fill={CORES.fundo} />
          </Svg>
        </View>

        <View style={styles.conteudo}>
          <View style={styles.card}>
            <Text style={styles.label}>Nome ou marca *</Text>
            <TextInput
              style={styles.input}
              value={nome}
              onChangeText={setNome}
              placeholder="Ex.: Ração Premium Adulto"
              placeholderTextColor={CORES.placeholder}
              autoComplete="off"
              importantForAutofill="no"
            />

            <Text style={styles.label}>Tamanho do pacote (kg) *</Text>
            <TextInput
              style={styles.input}
              value={tamanho}
              onChangeText={(t) => setTamanho(t.replace(/[^0-9.,]/g, '').slice(0, 6))}
              placeholder="Ex.: 10"
              placeholderTextColor={CORES.placeholder}
              keyboardType="decimal-pad"
            />
            <View style={styles.chips}>
              {TAMANHOS.map((t) => {
                const texto = textoNumero(t);
                return (
                  <TouchableOpacity
                    key={t}
                    style={[styles.chip, tamanho === texto && styles.chipAtivo]}
                    onPress={() => setTamanho(texto)}
                  >
                    <Text style={[styles.chipTexto, tamanho === texto && styles.chipTextoAtivo]}>{texto} kg</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>Consumo diário (gramas) *</Text>
            <TextInput
              style={styles.input}
              value={consumo}
              onChangeText={(t) => setConsumo(t.replace(/[^0-9.,]/g, '').slice(0, 6))}
              placeholder="Ex.: 250"
              placeholderTextColor={CORES.placeholder}
              keyboardType="decimal-pad"
            />
            <Text style={styles.ajuda}>
              Dica: a quantidade diária costuma vir na tabela da embalagem, conforme o peso do pet.
            </Text>

            <Text style={styles.label}>Pacote atual aberto em</Text>
            {dataAbertura ? (
              <View style={styles.linha}>
                <TouchableOpacity
                  style={[styles.campoData, { flex: 1 }]}
                  onPress={() => setMostrarCalendario(true)}
                >
                  <MaterialCommunityIcons name="calendar" size={20} color={CORES.primaria} />
                  <Text style={styles.campoDataTexto}>{formatarData(dataAbertura)}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.botaoRemover} onPress={() => setDataAbertura(null)}>
                  <MaterialCommunityIcons name="close" size={20} color={CORES.perigo} />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.linha}>
                <TouchableOpacity style={styles.opcao} onPress={() => setDataAbertura(paraISO(new Date()))}>
                  <Text style={styles.opcaoTexto}>Abri hoje</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.opcao} onPress={() => setMostrarCalendario(true)}>
                  <Text style={styles.opcaoTexto}>Escolher data</Text>
                </TouchableOpacity>
              </View>
            )}

            <Text style={styles.label}>Observações</Text>
            <TextInput
              style={[styles.input, styles.inputObservacoes]}
              value={observacoes}
              onChangeText={setObservacoes}
              placeholder="Ex.: sabor, linha, recomendação do veterinário..."
              placeholderTextColor={CORES.placeholder}
              multiline
              textAlignVertical="top"
              autoComplete="off"
              importantForAutofill="no"
            />
          </View>

          <TouchableOpacity style={styles.botao} onPress={salvar} activeOpacity={0.85}>
            <MaterialCommunityIcons name="check" size={20} color={CORES.branco} />
            <Text style={styles.botaoTexto}>{racao ? 'Salvar alterações' : 'Cadastrar ração'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelar} onPress={onCancelar}>
            <Text style={styles.cancelarTexto}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {mostrarCalendario && (
        <DateTimePicker
          value={dataAbertura ? deISO(dataAbertura) : new Date()}
          mode="date"
          maximumDate={new Date()}
          onChange={aoEscolherData}
        />
      )}
    </KeyboardAvoidingView>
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
  titulo: { fontFamily: FONTES.extraNegrito, fontSize: 21, color: CORES.branco },
  subtitulo: { fontFamily: FONTES.regular, fontSize: 13, color: CORES.menta },
  onda: { position: 'absolute', bottom: -1, left: 0, right: 0 },
  conteudo: { paddingHorizontal: 22, marginTop: -26 },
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
    marginTop: 14,
  },
  ajuda: { fontFamily: FONTES.regular, fontSize: 11, color: CORES.textoSuave, marginTop: 6 },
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
  inputObservacoes: { height: 90, paddingTop: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: CORES.fundo,
    borderWidth: 1,
    borderColor: CORES.borda,
  },
  chipAtivo: { backgroundColor: CORES.primariaEscura, borderColor: CORES.primariaEscura },
  chipTexto: { fontFamily: FONTES.media, fontSize: 12, color: CORES.primariaEscura },
  chipTextoAtivo: { color: CORES.branco },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  campoData: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: CAMPO_FUNDO,
    borderWidth: 1.5,
    borderColor: CORES.cremeEscuro,
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  campoDataTexto: { fontFamily: FONTES.media, fontSize: 14, color: CORES.texto },
  botaoRemover: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#FBE4E3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  opcao: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: CORES.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
  opcaoTexto: { fontFamily: FONTES.seminegrito, fontSize: 13, color: CORES.primaria },
  destaque: {
    backgroundColor: '#DDF1EC',
    borderRadius: 14,
    padding: 12,
    marginTop: 14,
  },
  destaqueTexto: { fontFamily: FONTES.seminegrito, fontSize: 13, color: CORES.primariaEscura },
  caixa: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16 },
  caixaTexto: { fontFamily: FONTES.media, fontSize: 13, color: CORES.texto },
  botao: {
    height: 54,
    flexDirection: 'row',
    gap: 8,
    backgroundColor: CORES.primariaEscura,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  botaoTexto: { fontFamily: FONTES.negrito, fontSize: 15, color: CORES.branco },
  cancelar: { alignItems: 'center', paddingVertical: 14 },
  cancelarTexto: { fontFamily: FONTES.seminegrito, fontSize: 14, color: CORES.textoSuave },
});