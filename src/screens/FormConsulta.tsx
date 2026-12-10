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

import { Consulta, DadosConsulta } from '../services/consultas';
import { paraISO, deISO, formatarData } from '../utils/datas';
import { CORES } from '../theme/cores';
import { FONTES } from '../theme/fontes';

const MOTIVOS = ['Check-up', 'Vacinação', 'Retorno', 'Exame', 'Cirurgia', 'Emergência'];
const CAMPO_FUNDO = '#FFFAEC';

interface FormConsultaProps {
  petNome: string;
  consulta?: Consulta;
  onCancelar: () => void;
  onSalvar: (dados: DadosConsulta) => void;
}

function horaParaData(hora: string | null): Date {
  const data = new Date();
  if (hora) {
    const [h, m] = hora.split(':').map(Number);
    data.setHours(h, m, 0, 0);
  } else {
    data.setHours(9, 0, 0, 0);
  }
  return data;
}

export default function FormConsulta({ petNome, consulta, onCancelar, onSalvar }: FormConsultaProps) {
  const [motivo, setMotivo] = useState(consulta?.motivo ?? '');
  const [data, setData] = useState(consulta?.data ?? paraISO(new Date()));
  const [hora, setHora] = useState<string | null>(consulta?.hora ?? null);
  const [local, setLocal] = useState(consulta?.local ?? '');
  const [veterinario, setVeterinario] = useState(consulta?.veterinario ?? '');
  const [observacoes, setObservacoes] = useState(consulta?.observacoes ?? '');
  const [picker, setPicker] = useState<'data' | 'hora' | null>(null);

  function aoEscolher(evento: DateTimePickerEvent, valor?: Date) {
    const qual = picker;
    setPicker(null);
    if (evento.type !== 'set' || !valor) return;
    if (qual === 'data') setData(paraISO(valor));
    if (qual === 'hora') {
      setHora(`${String(valor.getHours()).padStart(2, '0')}:${String(valor.getMinutes()).padStart(2, '0')}`);
    }
  }

  function salvar() {
    if (!motivo.trim()) {
      Alert.alert('Atenção', 'Informe o motivo da consulta.');
      return;
    }
    onSalvar({ data, hora, motivo, local, veterinario, observacoes });
  }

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
              <Text style={styles.titulo}>{consulta ? 'Editar consulta' : 'Nova consulta'}</Text>
              <Text style={styles.subtitulo}>Pet: {petNome}</Text>
            </View>
          </View>
          <Svg width="100%" height={36} viewBox="0 0 400 36" preserveAspectRatio="none" style={styles.onda}>
            <Path d="M0 18 C 110 44, 290 -6, 400 18 L400 36 L0 36 Z" fill={CORES.fundo} />
          </Svg>
        </View>

        <View style={styles.conteudo}>
          <View style={styles.card}>
            <Text style={styles.label}>Motivo *</Text>
            <TextInput
              style={styles.input}
              value={motivo}
              onChangeText={setMotivo}
              placeholder="Ex.: check-up anual"
              placeholderTextColor={CORES.placeholder}
              autoComplete="off"
              importantForAutofill="no"
            />
            <View style={styles.chips}>
              {MOTIVOS.map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.chip, motivo === m && styles.chipAtivo]}
                  onPress={() => setMotivo(m)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.chipTexto, motivo === m && styles.chipTextoAtivo]}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.linha}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Data *</Text>
                <TouchableOpacity style={styles.campoData} onPress={() => setPicker('data')} activeOpacity={0.8}>
                  <MaterialCommunityIcons name="calendar" size={20} color={CORES.primaria} />
                  <Text style={styles.campoDataTexto}>{formatarData(data)}</Text>
                </TouchableOpacity>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Hora</Text>
                <TouchableOpacity style={styles.campoData} onPress={() => setPicker('hora')} activeOpacity={0.8}>
                  <MaterialCommunityIcons name="clock-outline" size={20} color={CORES.primaria} />
                  <Text style={styles.campoDataTexto}>{hora ?? 'Definir'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.label}>Clínica ou local</Text>
            <TextInput
              style={styles.input}
              value={local}
              onChangeText={setLocal}
              placeholder="Opcional"
              placeholderTextColor={CORES.placeholder}
              autoCapitalize="words"
              autoComplete="off"
              importantForAutofill="no"
            />

            <Text style={styles.label}>Veterinário</Text>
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
              placeholder="Sintomas, exames solicitados, orientações..."
              placeholderTextColor={CORES.placeholder}
              multiline
              textAlignVertical="top"
              autoComplete="off"
              importantForAutofill="no"
            />
          </View>

          <TouchableOpacity style={styles.botao} onPress={salvar} activeOpacity={0.85}>
            <MaterialCommunityIcons name="check" size={20} color={CORES.branco} />
            <Text style={styles.botaoTexto}>{consulta ? 'Salvar alterações' : 'Agendar consulta'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelar} onPress={onCancelar}>
            <Text style={styles.cancelarTexto}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {picker && (
        <DateTimePicker
          value={picker === 'hora' ? horaParaData(hora) : deISO(data)}
          mode={picker === 'hora' ? 'time' : 'date'}
          is24Hour
          onChange={aoEscolher}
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
  linha: { flexDirection: 'row', gap: 10 },
  campoData: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: CAMPO_FUNDO,
    borderWidth: 1.5,
    borderColor: CORES.cremeEscuro,
    borderRadius: 14,
    paddingHorizontal: 12,
  },
  campoDataTexto: { fontFamily: FONTES.media, fontSize: 14, color: CORES.texto },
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