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

import { Medicamento, DadosMedicamento } from '../services/medicamentos';
import { paraISO, deISO, formatarData } from '../utils/datas';
import { CORES } from '../theme/cores';
import { FONTES } from '../theme/fontes';

const TIPOS = ['Vermífugo', 'Antipulgas', 'Antibiótico', 'Anti-inflamatório', 'Suplemento'];
const FREQUENCIAS = [
  '1x ao dia',
  '2x ao dia',
  '3x ao dia',
  'A cada 8 horas',
  'A cada 12 horas',
  'Semanal',
  'Mensal',
  'Dose única',
];
const CAMPO_FUNDO = '#FFFAEC';

interface FormMedicamentoProps {
  petNome: string;
  medicamento?: Medicamento;
  onCancelar: () => void;
  onSalvar: (dados: DadosMedicamento) => void;
}

export default function FormMedicamento({ petNome, medicamento, onCancelar, onSalvar }: FormMedicamentoProps) {
  const [nome, setNome] = useState(medicamento?.nome ?? '');
  const [dosagem, setDosagem] = useState(medicamento?.dosagem ?? '');
  const [frequencia, setFrequencia] = useState(medicamento?.frequencia ?? '');
  const [dataInicio, setDataInicio] = useState(medicamento?.data_inicio ?? paraISO(new Date()));
  const [dataFim, setDataFim] = useState<string | null>(medicamento?.data_fim ?? null);
  const [observacoes, setObservacoes] = useState(medicamento?.observacoes ?? '');
  const [picker, setPicker] = useState<'inicio' | 'fim' | null>(null);

  function aoEscolherData(evento: DateTimePickerEvent, data?: Date) {
    const qual = picker;
    setPicker(null);
    if (evento.type !== 'set' || !data) return;
    if (qual === 'inicio') setDataInicio(paraISO(data));
    if (qual === 'fim') setDataFim(paraISO(data));
  }

  function salvar() {
    if (!nome.trim()) {
      Alert.alert('Atenção', 'Informe o nome do medicamento.');
      return;
    }
    if (dataFim && dataFim < dataInicio) {
      Alert.alert('Atenção', 'A data de fim precisa ser igual ou depois da data de início.');
      return;
    }
    onSalvar({ nome, dosagem, frequencia, dataInicio, dataFim, observacoes });
  }

  const valorPicker = picker === 'fim' ? (dataFim ? deISO(dataFim) : deISO(dataInicio)) : deISO(dataInicio);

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
              <Text style={styles.titulo}>{medicamento ? 'Editar medicamento' : 'Novo medicamento'}</Text>
              <Text style={styles.subtitulo}>Pet: {petNome}</Text>
            </View>
          </View>
          <Svg width="100%" height={36} viewBox="0 0 400 36" preserveAspectRatio="none" style={styles.onda}>
            <Path d="M0 18 C 110 44, 290 -6, 400 18 L400 36 L0 36 Z" fill={CORES.fundo} />
          </Svg>
        </View>

        <View style={styles.conteudo}>
          <View style={styles.card}>
            <Text style={styles.label}>Nome do medicamento *</Text>
            <TextInput
              style={styles.input}
              value={nome}
              onChangeText={setNome}
              placeholder="Ex.: nome que está na embalagem"
              placeholderTextColor={CORES.placeholder}
              autoComplete="off"
              importantForAutofill="no"
            />
            <View style={styles.chips}>
              {TIPOS.map((tipo) => (
                <TouchableOpacity
                  key={tipo}
                  style={[styles.chip, nome === tipo && styles.chipAtivo]}
                  onPress={() => setNome(tipo)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.chipTexto, nome === tipo && styles.chipTextoAtivo]}>{tipo}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Dosagem</Text>
            <TextInput
              style={styles.input}
              value={dosagem}
              onChangeText={setDosagem}
              placeholder="Ex.: 1 comprimido, 5 ml, 2 gotas"
              placeholderTextColor={CORES.placeholder}
              autoComplete="off"
              importantForAutofill="no"
            />

            <Text style={styles.label}>Frequência</Text>
            <TextInput
              style={styles.input}
              value={frequencia}
              onChangeText={setFrequencia}
              placeholder="Ex.: a cada 12 horas"
              placeholderTextColor={CORES.placeholder}
              autoComplete="off"
              importantForAutofill="no"
            />
            <View style={styles.chips}>
              {FREQUENCIAS.map((f) => (
                <TouchableOpacity
                  key={f}
                  style={[styles.chip, frequencia === f && styles.chipAtivo]}
                  onPress={() => setFrequencia(f)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.chipTexto, frequencia === f && styles.chipTextoAtivo]}>{f}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Início *</Text>
            <TouchableOpacity style={styles.campoData} onPress={() => setPicker('inicio')} activeOpacity={0.8}>
              <MaterialCommunityIcons name="calendar" size={20} color={CORES.primaria} />
              <Text style={styles.campoDataTexto}>{formatarData(dataInicio)}</Text>
            </TouchableOpacity>

            <Text style={styles.label}>Fim do tratamento</Text>
            {dataFim ? (
              <View style={styles.linha}>
                <TouchableOpacity
                  style={[styles.campoData, { flex: 1 }]}
                  onPress={() => setPicker('fim')}
                  activeOpacity={0.8}
                >
                  <MaterialCommunityIcons name="calendar-check" size={20} color={CORES.primaria} />
                  <Text style={styles.campoDataTexto}>{formatarData(dataFim)}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.botaoRemover}
                  onPress={() => setDataFim(null)}
                  accessibilityLabel="Remover data de fim"
                >
                  <MaterialCommunityIcons name="close" size={20} color={CORES.perigo} />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.linha}>
                <View style={[styles.opcao, styles.opcaoInfo]}>
                  <Text style={styles.opcaoInfoTexto}>Uso contínuo</Text>
                </View>
                <TouchableOpacity style={styles.opcao} onPress={() => setPicker('fim')} activeOpacity={0.8}>
                  <Text style={styles.opcaoTexto}>Definir data de fim</Text>
                </TouchableOpacity>
              </View>
            )}

            <Text style={styles.label}>Observações</Text>
            <TextInput
              style={[styles.input, styles.inputObservacoes]}
              value={observacoes}
              onChangeText={setObservacoes}
              placeholder="Ex.: dar junto com a comida, orientação do veterinário..."
              placeholderTextColor={CORES.placeholder}
              multiline
              textAlignVertical="top"
              autoComplete="off"
              importantForAutofill="no"
            />
          </View>

          <TouchableOpacity style={styles.botao} onPress={salvar} activeOpacity={0.85}>
            <MaterialCommunityIcons name="check" size={20} color={CORES.branco} />
            <Text style={styles.botaoTexto}>{medicamento ? 'Salvar alterações' : 'Registrar medicamento'}</Text>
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
          minimumDate={picker === 'fim' ? deISO(dataInicio) : undefined}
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
  opcaoInfo: { borderColor: CORES.borda, backgroundColor: CORES.fundo },
  opcaoInfoTexto: { fontFamily: FONTES.media, fontSize: 13, color: CORES.textoSuave },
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