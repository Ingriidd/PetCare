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

import { Vacina, DadosVacina } from '../services/vacinas';
import { paraISO, deISO, formatarData } from '../utils/datas';
import { CORES } from '../theme/cores';
import { FONTES } from '../theme/fontes';

const SUGESTOES = ['V8', 'V10', 'Antirrábica', 'Gripe canina', 'Giárdia', 'V4 felina', 'V5 felina', 'FeLV'];
const CAMPO_FUNDO = '#FFFAEC';

interface FormVacinaProps {
  petNome: string;
  vacina?: Vacina;
  onCancelar: () => void;
  onSalvar: (dados: DadosVacina) => void;
}

export default function FormVacina({ petNome, vacina, onCancelar, onSalvar }: FormVacinaProps) {
  const [nome, setNome] = useState(vacina?.nome ?? '');
  const [dataAplicacao, setDataAplicacao] = useState(vacina?.data_aplicacao ?? paraISO(new Date()));
  const [proximaDose, setProximaDose] = useState<string | null>(vacina?.proxima_dose ?? null);
  const [veterinario, setVeterinario] = useState(vacina?.veterinario ?? '');
  const [observacoes, setObservacoes] = useState(vacina?.observacoes ?? '');
  const [picker, setPicker] = useState<'aplicacao' | 'reforco' | null>(null);

  function aoEscolherData(evento: DateTimePickerEvent, data?: Date) {
    const qual = picker;
    setPicker(null);
    if (evento.type !== 'set' || !data) return;
    if (qual === 'aplicacao') setDataAplicacao(paraISO(data));
    if (qual === 'reforco') setProximaDose(paraISO(data));
  }

  function reforcoEmUmAno() {
    const data = deISO(dataAplicacao);
    data.setFullYear(data.getFullYear() + 1);
    setProximaDose(paraISO(data));
  }

  function salvar() {
    if (!nome.trim()) {
      Alert.alert('Atenção', 'Informe o nome da vacina.');
      return;
    }
    if (proximaDose && proximaDose <= dataAplicacao) {
      Alert.alert('Atenção', 'A data do reforço precisa ser depois da data de aplicação.');
      return;
    }
    onSalvar({ nome, dataAplicacao, proximaDose, veterinario, observacoes });
  }

  const valorPicker =
    picker === 'reforco' ? (proximaDose ? deISO(proximaDose) : new Date()) : deISO(dataAplicacao);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" />

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.conteudoScroll}>
        <View style={styles.cabecalho}>
          <View style={styles.cabecalhoLinha}>
            <TouchableOpacity style={styles.botaoIcone} onPress={onCancelar} accessibilityLabel="Voltar">
              <MaterialCommunityIcons name="arrow-left" size={22} color={CORES.branco} />
            </TouchableOpacity>
            <View style={styles.cabecalhoTextos}>
              <Text style={styles.titulo}>{vacina ? 'Editar vacina' : 'Nova vacina'}</Text>
              <Text style={styles.subtitulo}>Pet: {petNome}</Text>
            </View>
          </View>
          <Svg width="100%" height={36} viewBox="0 0 400 36" preserveAspectRatio="none" style={styles.onda}>
            <Path d="M0 18 C 110 44, 290 -6, 400 18 L400 36 L0 36 Z" fill={CORES.fundo} />
          </Svg>
        </View>

        <View style={styles.conteudo}>
          <View style={styles.card}>
            <Text style={styles.label}>Nome da vacina *</Text>
            <TextInput
              style={styles.input}
              value={nome}
              onChangeText={setNome}
              placeholder="Ex.: V10"
              placeholderTextColor={CORES.placeholder}
              autoComplete="off"
              importantForAutofill="no"
            />
            <View style={styles.sugestoes}>
              {SUGESTOES.map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.sugestao, nome === s && styles.sugestaoAtiva]}
                  onPress={() => setNome(s)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.sugestaoTexto, nome === s && styles.sugestaoTextoAtivo]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Data de aplicação *</Text>
            <TouchableOpacity style={styles.campoData} onPress={() => setPicker('aplicacao')} activeOpacity={0.8}>
              <MaterialCommunityIcons name="calendar" size={20} color={CORES.primaria} />
              <Text style={styles.campoDataTexto}>{formatarData(dataAplicacao)}</Text>
            </TouchableOpacity>

            <Text style={styles.label}>Próximo reforço</Text>
            {proximaDose ? (
              <View style={styles.linha}>
                <TouchableOpacity
                  style={[styles.campoData, { flex: 1 }]}
                  onPress={() => setPicker('reforco')}
                  activeOpacity={0.8}
                >
                  <MaterialCommunityIcons name="calendar-clock" size={20} color={CORES.primaria} />
                  <Text style={styles.campoDataTexto}>{formatarData(proximaDose)}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.botaoRemover}
                  onPress={() => setProximaDose(null)}
                  accessibilityLabel="Remover reforço"
                >
                  <MaterialCommunityIcons name="close" size={20} color={CORES.perigo} />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.linha}>
                <TouchableOpacity style={styles.opcao} onPress={reforcoEmUmAno} activeOpacity={0.8}>
                  <Text style={styles.opcaoTexto}>Em 1 ano</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.opcao} onPress={() => setPicker('reforco')} activeOpacity={0.8}>
                  <Text style={styles.opcaoTexto}>Escolher data</Text>
                </TouchableOpacity>
              </View>
            )}

            <Text style={styles.label}>Veterinário ou clínica</Text>
            <TextInput
              style={styles.input}
              value={veterinario}
              onChangeText={setVeterinario}
              placeholder="Opcional"
              placeholderTextColor={CORES.placeholder}
              autoCapitalize="words"
              autoComplete="off"
              importantForAutofill="no"
            />

            <Text style={styles.label}>Observações</Text>
            <TextInput
              style={[styles.input, styles.inputObservacoes]}
              value={observacoes}
              onChangeText={setObservacoes}
              placeholder="Lote, reações, recomendações do veterinário..."
              placeholderTextColor={CORES.placeholder}
              multiline
              textAlignVertical="top"
              autoComplete="off"
              importantForAutofill="no"
            />
          </View>

          <TouchableOpacity style={styles.botao} onPress={salvar} activeOpacity={0.85}>
            <MaterialCommunityIcons name="check" size={20} color={CORES.branco} />
            <Text style={styles.botaoTexto}>{vacina ? 'Salvar alterações' : 'Registrar vacina'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelar} onPress={onCancelar}>
            <Text style={styles.cancelarTexto}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {picker && (
        <DateTimePicker
          value={valorPicker}
          mode="date"
          onChange={aoEscolherData}
          maximumDate={picker === 'aplicacao' ? new Date() : undefined}
          minimumDate={picker === 'reforco' ? deISO(dataAplicacao) : undefined}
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
  titulo: { fontFamily: FONTES.extraNegrito, fontSize: 22, color: CORES.branco },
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
  sugestoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  sugestao: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: CORES.fundo,
    borderWidth: 1,
    borderColor: CORES.borda,
  },
  sugestaoAtiva: { backgroundColor: CORES.primariaEscura, borderColor: CORES.primariaEscura },
  sugestaoTexto: { fontFamily: FONTES.media, fontSize: 12, color: CORES.primariaEscura },
  sugestaoTextoAtivo: { color: CORES.branco },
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
  linha: { flexDirection: 'row', alignItems: 'center', gap: 8 },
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