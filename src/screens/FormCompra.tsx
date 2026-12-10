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
import { Racao, DadosCompra, formatarReais } from '../services/racoes';
import { paraISO, deISO, formatarData } from '../utils/datas';
import { CORES } from '../theme/cores';
import { FONTES } from '../theme/fontes';

const CAMPO_FUNDO = '#FFFAEC';

function numero(texto: string): number {
  return parseFloat(texto.replace(',', '.'));
}

interface FormCompraProps {
  racao: Racao;
  onCancelar: () => void;
  onSalvar: (dados: DadosCompra, abrirAgora: boolean) => void;
}

export default function FormCompra({ racao, onCancelar, onSalvar }: FormCompraProps) {
  const [data, setData] = useState(paraISO(new Date()));
  const [loja, setLoja] = useState('');
  const [preco, setPreco] = useState('');
  const [tamanho, setTamanho] = useState(String(racao.tamanho_kg).replace('.', ','));
  const [abrirAgora, setAbrirAgora] = useState(false);
  const [mostrarCalendario, setMostrarCalendario] = useState(false);

  const precoNumero = numero(preco);
  const tamanhoNumero = numero(tamanho);
  const precoKg = precoNumero > 0 && tamanhoNumero > 0 ? precoNumero / tamanhoNumero : null;

  function aoEscolherData(evento: DateTimePickerEvent, valor?: Date) {
    setMostrarCalendario(false);
    if (evento.type === 'set' && valor) setData(paraISO(valor));
  }

  function salvar() {
    if (!loja.trim()) {
      Alert.alert('Atenção', 'Informe a loja onde comprou.');
      return;
    }
    if (!precoNumero || precoNumero <= 0) {
      Alert.alert('Atenção', 'Informe o preço pago (por exemplo: 189,90).');
      return;
    }
    if (!tamanhoNumero || tamanhoNumero <= 0 || tamanhoNumero > 50) {
      Alert.alert('Atenção', 'Informe o tamanho do pacote em kg.');
      return;
    }
    onSalvar({ data, loja, preco: precoNumero, tamanhoKg: tamanhoNumero }, abrirAgora);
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
              <Text style={styles.titulo}>Registrar compra</Text>
              <Text style={styles.subtitulo}>{racao.nome}</Text>
            </View>
          </View>
          <Svg width="100%" height={36} viewBox="0 0 400 36" preserveAspectRatio="none" style={styles.onda}>
            <Path d="M0 18 C 110 44, 290 -6, 400 18 L400 36 L0 36 Z" fill={CORES.fundo} />
          </Svg>
        </View>

        <View style={styles.conteudo}>
          <View style={styles.card}>
            <Text style={styles.label}>Data da compra *</Text>
            <TouchableOpacity style={styles.campoData} onPress={() => setMostrarCalendario(true)}>
              <MaterialCommunityIcons name="calendar" size={20} color={CORES.primaria} />
              <Text style={styles.campoDataTexto}>{formatarData(data)}</Text>
            </TouchableOpacity>

            <Text style={styles.label}>Loja *</Text>
            <TextInput
              style={styles.input}
              value={loja}
              onChangeText={setLoja}
              placeholder="Ex.: pet shop do bairro, site, mercado..."
              placeholderTextColor={CORES.placeholder}
              autoCapitalize="words"
              autoComplete="off"
              importantForAutofill="no"
            />

            <Text style={styles.label}>Preço pago (R$) *</Text>
            <TextInput
              style={styles.input}
              value={preco}
              onChangeText={(t) => setPreco(t.replace(/[^0-9.,]/g, '').slice(0, 9))}
              placeholder="Ex.: 189,90"
              placeholderTextColor={CORES.placeholder}
              keyboardType="decimal-pad"
            />

            <Text style={styles.label}>Tamanho do pacote (kg) *</Text>
            <TextInput
              style={styles.input}
              value={tamanho}
              onChangeText={(t) => setTamanho(t.replace(/[^0-9.,]/g, '').slice(0, 6))}
              keyboardType="decimal-pad"
            />

            {precoKg !== null && (
              <View style={styles.destaque}>
                <Text style={styles.destaqueTexto}>Preço por kg: {formatarReais(precoKg)}</Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.caixa}
              onPress={() => setAbrirAgora(!abrirAgora)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: abrirAgora }}
            >
              <MaterialCommunityIcons
                name={abrirAgora ? 'checkbox-marked' : 'checkbox-blank-outline'}
                size={22}
                color={abrirAgora ? CORES.primaria : CORES.placeholder}
              />
              <Text style={styles.caixaTexto}>Abri este pacote agora (atualiza a previsão)</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.botao} onPress={salvar} activeOpacity={0.85}>
            <MaterialCommunityIcons name="check" size={20} color={CORES.branco} />
            <Text style={styles.botaoTexto}>Registrar compra</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelar} onPress={onCancelar}>
            <Text style={styles.cancelarTexto}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {mostrarCalendario && (
        <DateTimePicker value={deISO(data)} mode="date" maximumDate={new Date()} onChange={aoEscolherData} />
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