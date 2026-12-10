import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import type { AlertButton } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

import { buscarPerfil, atualizarPerfil, atualizarFotoUsuario, alterarSenha } from '../services/auth';
import { escolherFoto, apagarFoto, OrigemFoto } from '../services/fotos';
import Patinha from '../components/Patinha';
import { CORES } from '../theme/cores';
import { FONTES } from '../theme/fontes';

interface PerfilProps {
  usuarioId: number;
  onVoltar: () => void;
}

const CAMPO_FUNDO = '#FFFAEC';

export default function Perfil({ usuarioId, onVoltar }: PerfilProps) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [cidade, setCidade] = useState('');
  const [foto, setFoto] = useState<string | null>(null);
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [salvandoSenha, setSalvandoSenha] = useState(false);

  useEffect(() => {
    try {
      const perfil = buscarPerfil(usuarioId);
      if (perfil) {
        setNome(perfil.nome);
        setEmail(perfil.email);
        setCidade(perfil.cidade ?? '');
        setFoto(perfil.foto);
      }
    } catch (error) {
      console.error('Erro ao carregar perfil:', error);
      Alert.alert('Erro', 'Não foi possível carregar seu perfil.');
    }
  }, [usuarioId]);

  const inicial = (nome.trim().charAt(0) || '?').toUpperCase();

  async function trocarFoto(origem: OrigemFoto) {
    try {
      const nova = await escolherFoto(origem, 'perfil');
      if (!nova) return;
      atualizarFotoUsuario(usuarioId, nova);
      apagarFoto(foto);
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
        console.error('Erro ao trocar foto de perfil:', error);
        Alert.alert('Erro', 'Não foi possível atualizar a foto.');
      }
    }
  }

  function removerFoto() {
    try {
      atualizarFotoUsuario(usuarioId, null);
      apagarFoto(foto);
      setFoto(null);
    } catch (error) {
      console.error('Erro ao remover foto de perfil:', error);
      Alert.alert('Erro', 'Não foi possível remover a foto.');
    }
  }

  function opcoesFoto() {
    const botoes: AlertButton[] = [
      foto
        ? { text: 'Remover', style: 'destructive', onPress: removerFoto }
        : { text: 'Cancelar', style: 'cancel' },
      { text: 'Galeria', onPress: () => trocarFoto('galeria') },
      { text: 'Câmera', onPress: () => trocarFoto('camera') },
    ];
    Alert.alert('Foto de perfil', 'De onde você quer pegar a foto?', botoes, { cancelable: true });
  }

  function salvarDados() {
    const resultado = atualizarPerfil(usuarioId, nome, email, cidade);
    Alert.alert(resultado.sucesso ? 'Pronto!' : 'Atenção', resultado.mensagem);
  }

  async function salvarSenha() {
    if (salvandoSenha) return;

    if (!senhaAtual || !novaSenha || !confirmarSenha) {
      Alert.alert('Atenção', 'Preencha os três campos de senha.');
      return;
    }

    if (novaSenha !== confirmarSenha) {
      Alert.alert('Atenção', 'A confirmação não é igual à nova senha.');
      return;
    }

    setSalvandoSenha(true);
    try {
      const resultado = await alterarSenha(usuarioId, senhaAtual, novaSenha);
      Alert.alert(resultado.sucesso ? 'Pronto!' : 'Atenção', resultado.mensagem);
      if (resultado.sucesso) {
        setSenhaAtual('');
        setNovaSenha('');
        setConfirmarSenha('');
      }
    } finally {
      setSalvandoSenha(false);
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
            <TouchableOpacity style={styles.botaoIcone} onPress={onVoltar} accessibilityLabel="Voltar">
              <MaterialCommunityIcons name="arrow-left" size={22} color={CORES.branco} />
            </TouchableOpacity>
            <Text style={styles.titulo}>Meu perfil</Text>
            <View style={styles.espacoBotao} />
          </View>

          <View style={styles.previa}>
            <TouchableOpacity
              style={styles.avatar}
              onPress={opcoesFoto}
              activeOpacity={0.85}
              accessibilityLabel="Alterar foto de perfil"
            >
              {foto ? (
                <Image source={{ uri: foto }} style={styles.avatarFoto} />
              ) : (
                <Text style={styles.avatarInicial}>{inicial}</Text>
              )}
              <View style={styles.cameraSelo}>
                <MaterialCommunityIcons name="camera" size={16} color={CORES.branco} />
              </View>
            </TouchableOpacity>
            <Text style={styles.previaNome}>{nome.trim() || 'Seu nome'}</Text>
            <Text style={styles.previaDica}>
              {foto ? 'Toque na foto para trocar' : 'Toque para adicionar uma foto'}
            </Text>
          </View>

          <Svg width="100%" height={36} viewBox="0 0 400 36" preserveAspectRatio="none" style={styles.onda}>
            <Path d="M0 18 C 110 44, 290 -6, 400 18 L400 36 L0 36 Z" fill={CORES.fundo} />
          </Svg>
        </View>

        <View style={styles.conteudo}>
          <View style={styles.card}>
            <View style={styles.cardTitulo}>
              <MaterialCommunityIcons name="account-outline" size={20} color={CORES.primaria} />
              <Text style={styles.cardTituloTexto}>Dados pessoais</Text>
            </View>

            <Text style={styles.label}>Nome</Text>
            <TextInput
              style={styles.input}
              value={nome}
              onChangeText={setNome}
              placeholder="Seu nome"
              placeholderTextColor={CORES.placeholder}
              autoCapitalize="words"
              autoComplete="off"
              importantForAutofill="no"
            />

            <Text style={styles.label}>E-mail</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="seuemail@email.com"
              placeholderTextColor={CORES.placeholder}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="off"
              importantForAutofill="no"
            />

            <Text style={styles.label}>Cidade</Text>
            <TextInput
              style={styles.input}
              value={cidade}
              onChangeText={setCidade}
              placeholder="Ex.: Belo Horizonte - MG"
              placeholderTextColor={CORES.placeholder}
              autoCapitalize="words"
              autoComplete="off"
              importantForAutofill="no"
            />
            <Text style={styles.ajuda}>
              Usaremos a cidade para sugerir veterinários e pet shops perto de você.
            </Text>

            <TouchableOpacity style={styles.botao} onPress={salvarDados} activeOpacity={0.85}>
              <MaterialCommunityIcons name="content-save-outline" size={20} color={CORES.branco} />
              <Text style={styles.botaoTexto}>Salvar dados</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <View style={styles.cardTitulo}>
              <MaterialCommunityIcons name="lock-outline" size={20} color={CORES.primaria} />
              <Text style={styles.cardTituloTexto}>Alterar senha</Text>
            </View>

            <Text style={styles.label}>Senha atual</Text>
            <TextInput
              style={styles.input}
              value={senhaAtual}
              onChangeText={setSenhaAtual}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="off"
              importantForAutofill="no"
            />

            <Text style={styles.label}>Nova senha</Text>
            <TextInput
              style={styles.input}
              value={novaSenha}
              onChangeText={setNovaSenha}
              secureTextEntry
              placeholder="Mínimo de 8 caracteres"
              placeholderTextColor={CORES.placeholder}
              autoCapitalize="none"
              autoComplete="off"
              importantForAutofill="no"
            />

            <Text style={styles.label}>Confirmar nova senha</Text>
            <TextInput
              style={styles.input}
              value={confirmarSenha}
              onChangeText={setConfirmarSenha}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="off"
              importantForAutofill="no"
            />

            <TouchableOpacity
              style={[styles.botao, salvandoSenha && styles.botaoDesabilitado]}
              onPress={salvarSenha}
              disabled={salvandoSenha}
              activeOpacity={0.85}
            >
              {salvandoSenha ? (
                <ActivityIndicator color={CORES.branco} />
              ) : (
                <>
                  <MaterialCommunityIcons name="lock-reset" size={20} color={CORES.branco} />
                  <Text style={styles.botaoTexto}>Alterar senha</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.rodape}>
            <Patinha tamanho={16} cor={CORES.primaria} />
            <Text style={styles.rodapeTexto}>PetCare • Seu espaço</Text>
          </View>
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
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: CORES.creme,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: CORES.primariaClara,
  },
  avatarFoto: { width: 102, height: 102, borderRadius: 51 },
  avatarInicial: { fontFamily: FONTES.extraNegrito, fontSize: 42, color: CORES.primariaEscura },
  cameraSelo: {
    position: 'absolute',
    right: 0,
    bottom: 2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: CORES.primariaEscura,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: CORES.branco,
  },
  previaNome: { fontFamily: FONTES.negrito, fontSize: 17, color: CORES.branco, marginTop: 8 },
  previaDica: { fontFamily: FONTES.regular, fontSize: 11, color: CORES.menta, marginTop: 2 },
  onda: { position: 'absolute', bottom: -1, left: 0, right: 0 },
  conteudo: { paddingHorizontal: 22, marginTop: -36 },
  card: {
    backgroundColor: CORES.branco,
    borderRadius: 24,
    padding: 20,
    marginBottom: 18,
    elevation: 5,
    shadowColor: CORES.primariaEscura,
    shadowOpacity: 0.1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
  },
  cardTitulo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  cardTituloTexto: { fontFamily: FONTES.extraNegrito, fontSize: 16, color: CORES.texto },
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
  ajuda: { fontFamily: FONTES.regular, fontSize: 11, color: CORES.textoSuave, marginTop: 6 },
  botao: {
    height: 52,
    flexDirection: 'row',
    gap: 8,
    backgroundColor: CORES.primariaEscura,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  botaoDesabilitado: { opacity: 0.6 },
  botaoTexto: { fontFamily: FONTES.negrito, fontSize: 15, color: CORES.branco },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 8,
  },
  rodapeTexto: { fontFamily: FONTES.regular, fontSize: 11, color: CORES.textoSuave },
});