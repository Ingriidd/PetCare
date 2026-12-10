import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
} from '@expo-google-fonts/poppins';
import Svg, { Path } from 'react-native-svg';

import { cadastrarUsuario, loginUsuario, buscarUsuarioPorId, buscarPerfil } from './src/services/auth';
import { salvarSessao, lerSessao, limparSessao } from './src/services/sessao';
import { iniciarBanco } from './src/database/database';
import Dashboard from './src/services/Dashboard';
import MeusPets from './src/screens/MeusPets';
import CadastroPet from './src/screens/CadastroPet';
import Perfil from './src/screens/Perfil';
import Vacinas from './src/screens/Vacinas';
import Medicamentos from './src/screens/Medicamentos';
import Consultas from './src/screens/Consultas';
import Lembretes from './src/screens/Lembretes';
import Racoes from './src/screens/Racoes';
import { listarLembretes, sincronizarNotificacoes, cancelarNotificacoes } from './src/services/lembretes';
import PertoDeVoce from './src/screens/PertoDeVoce';
import type { CategoriaBusca } from './src/services/locais';
import { Pet } from './src/services/pets';
import Patinha from './src/components/Patinha';
import { CORES } from './src/theme/cores';
import { FONTES } from './src/theme/fontes';

type Tela = 'login' | 'cadastro' | 'dashboard' | 'pets' | 'cadastroPet' | 'perfil' | 'vacinas' | 'medicamentos' | 'pertoDeVoce' | 'consultas' | 'lembretes' | 'racoes';
type Campo = 'nome' | 'email' | 'senha';

const CAMPO_FUNDO = '#FFFAEC';

const PATINHAS_TOPO = [
  { top: 48, left: 22, tamanho: 34, giro: '-25deg' },
  { top: 132, left: 64, tamanho: 20, giro: '15deg' },
  { top: 40, right: 36, tamanho: 26, giro: '30deg' },
  { top: 140, right: 22, tamanho: 38, giro: '-10deg' },
];

export default function App() {
  const [tela, setTela] = useState<Tela>('login');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [petEmEdicao, setPetEmEdicao] = useState<Pet | null>(null);
  const [campoFocado, setCampoFocado] = useState<Campo | null>(null);
  const [manterConectado, setManterConectado] = useState(true);
  const [verificandoSessao, setVerificandoSessao] = useState(true);
  const [categoriaPerto, setCategoriaPerto] = useState<CategoriaBusca>('veterinarios');

  const emailRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const senhaRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const [fontesCarregadas] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  });

  const [usuarioLogado, setUsuarioLogado] = useState<{
    id: number;
    nome: string;
    email: string;
  } | null>(null);

  useEffect(() => {
    try {
      iniciarBanco();
      console.log('Banco de dados PetCare inicializado!');
    } catch (error) {
      console.error('Erro ao inicializar banco:', error);
      Alert.alert('Erro', 'Não foi possível inicializar o banco de dados.');
    }
    restaurarSessao();
  }, []);

  useEffect(() => {
    if (usuarioLogado && tela === 'dashboard') {
      sincronizarNotificacoes(usuarioLogado.id).catch((e) =>
        console.warn('Lembretes não sincronizados:', e)
      );
    }
  }, [usuarioLogado, tela]);
  function mudarTela(novaTela: 'login' | 'cadastro') {
    if (novaTela === tela) return;
    setTela(novaTela);
    setNome('');
    setEmail('');
    setSenha('');
    setMostrarSenha(false);
  }

  function alternarTela() {
    mudarTela(tela === 'login' ? 'cadastro' : 'login');
  }

  async function restaurarSessao() {
    try {
      const id = await lerSessao();
      if (id) {
        const usuario = buscarUsuarioPorId(id);
        if (usuario) {
          setUsuarioLogado(usuario);
          setTela('dashboard');
        } else {
          await limparSessao();
        }
      }
    } catch (error) {
      console.error('Erro ao restaurar sessão:', error);
    } finally {
      setVerificandoSessao(false);
    }
  }
  async function continuar() {
    if (carregando) return;

    if (tela === 'cadastro' && !nome.trim()) {
      Alert.alert('Atenção', 'Informe seu nome.');
      return;
    }

    if (!email.trim() || !senha.trim()) {
      Alert.alert('Atenção', 'Preencha seu e-mail e sua senha.');
      return;
    }

    setCarregando(true);

    try {
      if (tela === 'cadastro') {
        const resultado = await cadastrarUsuario(nome, email, senha);

        Alert.alert(
          resultado.sucesso ? 'Sucesso!' : 'Atenção',
          resultado.mensagem
        );

        if (resultado.sucesso) {
          setTela('login');
          setNome('');
          setEmail('');
          setSenha('');
        }

        return;
      }

      const resultado = await loginUsuario(email, senha);

      if (resultado.sucesso && resultado.usuario) {
        if (manterConectado) {
          await salvarSessao(resultado.usuario.id).catch((e) => console.error('Erro ao salvar sessão:', e));
        }
        setUsuarioLogado(resultado.usuario);
        setTela('dashboard');
      } else {
        Alert.alert('Não foi possível entrar', resultado.mensagem);
      }
    } catch (error) {
      console.error('Erro na autenticação:', error);
      Alert.alert('Erro', 'Ocorreu um problema. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  }

  function sair() {
    cancelarNotificacoes().catch((e) => console.warn('Erro ao cancelar lembretes:', e));
    limparSessao().catch((e) => console.error('Erro ao limpar sessão:', e));
    setUsuarioLogado(null);
    setEmail('');
    setSenha('');
    setNome('');
    setTela('login');
  }

  if (!fontesCarregadas || verificandoSessao) {
    return (
      <View style={styles.carregandoFontes}>
        <ActivityIndicator color={CORES.primaria} />
      </View>
    );
  }

  if (usuarioLogado && tela === 'pertoDeVoce') {
    return (
      <PertoDeVoce
        usuarioId={usuarioLogado.id}
        categoriaInicial={categoriaPerto}
        onVoltar={() => setTela('dashboard')}
      />
    );
  }
  if (usuarioLogado && tela === 'racoes') {
    return (
      <Racoes
        usuarioId={usuarioLogado.id}
        onVoltar={() => setTela('dashboard')}
        onAbrirPets={() => setTela('pets')}
      />
    );
  }
  if (usuarioLogado && tela === 'lembretes') {
    return (
      <Lembretes
        usuarioId={usuarioLogado.id}
        onVoltar={() => setTela('dashboard')}
      />
    );
  }
  if (usuarioLogado && tela === 'consultas') {
    return (
      <Consultas
        usuarioId={usuarioLogado.id}
        onVoltar={() => setTela('dashboard')}
        onAbrirPets={() => setTela('pets')}
      />
    );
  }
  if (usuarioLogado && tela === 'medicamentos') {
    return (
      <Medicamentos
        usuarioId={usuarioLogado.id}
        onVoltar={() => setTela('dashboard')}
        onAbrirPets={() => setTela('pets')}
      />
    );
  }
  if (usuarioLogado && tela === 'vacinas') {
    return (
      <Vacinas
        usuarioId={usuarioLogado.id}
        onVoltar={() => setTela('dashboard')}
        onAbrirPets={() => setTela('pets')}
      />
    );
  }
  if (usuarioLogado && tela === 'perfil') {
    return (
      <Perfil
        usuarioId={usuarioLogado.id}
        onVoltar={() => setTela('dashboard')}
      />
    );
  }

  const perfilAtual = usuarioLogado ? buscarPerfil(usuarioLogado.id) : null;
  let quantidadeLembretes = 0;
  try {
    quantidadeLembretes = usuarioLogado ? listarLembretes(usuarioLogado.id).length : 0;
  } catch (error) {
    console.warn('Erro ao contar lembretes:', error);
  }
  if (usuarioLogado && tela === 'dashboard') {
    return (
      <Dashboard
        nome={perfilAtual?.nome ?? usuarioLogado.nome}
        foto={perfilAtual?.foto ?? null}
        onAbrirPerfil={() => setTela('perfil')}
        onAbrirVacinas={() => setTela('vacinas')}
        onAbrirMedicamentos={() => setTela('medicamentos')}
        onAbrirConsultas={() => setTela('consultas')}
        onAbrirLembretes={() => setTela('lembretes')}
        onAbrirRacoes={() => setTela('racoes')}
        quantidadeLembretes={quantidadeLembretes}
        onAbrirPertoDeVoce={(categoria) => {
          setCategoriaPerto(categoria);
          setTela('pertoDeVoce');
        }}
        onAbrirPets={() => setTela('pets')}
        onSair={sair}
      />
    );
  }

  if (usuarioLogado && tela === 'pets') {
    return (
      <MeusPets
        usuarioId={usuarioLogado.id}
        onVoltar={() => setTela('dashboard')}
        onAdicionar={() => {
          setPetEmEdicao(null);
          setTela('cadastroPet');
        }}
        onEditar={(pet) => {
          setPetEmEdicao(pet);
          setTela('cadastroPet');
        }}
      />
    );
  }

  if (usuarioLogado && tela === 'cadastroPet') {
    return (
      <CadastroPet
        usuarioId={usuarioLogado.id}
        pet={petEmEdicao ?? undefined}
        onVoltar={() => setTela('pets')}
        onPetCadastrado={() => {
          setPetEmEdicao(null);
          setTela('pets');
        }}
      />
    );
  }

  const ehLogin = tela === 'login';

  function corIcone(campo: Campo) {
    return campoFocado === campo ? CORES.primaria : CORES.placeholder;
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.cabecalho}>
          {PATINHAS_TOPO.map((p, i) => (
            <View
              key={i}
              style={[
                styles.patinhaDecor,
                { top: p.top, left: p.left, right: p.right, transform: [{ rotate: p.giro }] },
              ]}
            >
              <Patinha tamanho={p.tamanho} cor={CORES.primariaClara} />
            </View>
          ))}

          <View style={styles.logo}>
            <Patinha tamanho={46} cor={CORES.primaria} />
          </View>

          <Text style={styles.tituloLogo}>PetCare</Text>
          <Text style={styles.subtituloLogo}>
            Cuidado, carinho e saúde para quem faz parte da família.
          </Text>

          <Svg
            width="100%"
            height={40}
            viewBox="0 0 400 40"
            preserveAspectRatio="none"
            style={styles.onda}
          >
            <Path d="M0 22 C 120 50, 280 -8, 400 22 L400 40 L0 40 Z" fill={CORES.fundo} />
          </Svg>
        </View>

        <View style={styles.conteudo}>
          <View style={styles.card}>
            <View style={styles.abas}>
              <TouchableOpacity
                style={[styles.aba, ehLogin && styles.abaAtiva]}
                onPress={() => mudarTela('login')}
                activeOpacity={0.8}
              >
                <Text style={[styles.abaTexto, ehLogin && styles.abaTextoAtivo]}>
                  Entrar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.aba, !ehLogin && styles.abaAtiva]}
                onPress={() => mudarTela('cadastro')}
                activeOpacity={0.8}
              >
                <Text style={[styles.abaTexto, !ehLogin && styles.abaTextoAtivo]}>
                  Criar conta
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.titulo}>
              {ehLogin ? 'Bem-vindo de volta!' : 'Crie sua conta'}
            </Text>

            <Text style={styles.descricao}>
              {ehLogin
                ? 'Entre para acompanhar os cuidados do seu pet.'
                : 'Cadastre-se e cuide melhor de quem você ama.'}
            </Text>

            {!ehLogin && (
              <View style={styles.campoContainer}>
                <Text style={styles.label}>Nome completo</Text>
                <View style={[styles.inputBox, campoFocado === 'nome' && styles.inputBoxFocado]}>
                  <Ionicons name="person-outline" size={19} color={corIcone('nome')} />
                  <TextInput
                    style={styles.input}
                    placeholder="Digite seu nome"
                    placeholderTextColor={CORES.placeholder}
                    value={nome}
                    onChangeText={setNome}
                    autoCapitalize="words" autoComplete="off" importantForAutofill="no"
                    returnKeyType="next"
                    submitBehavior="submit"
                    onSubmitEditing={() => { if (nome.trim()) emailRef.current?.focus(); }}
                    onFocus={() => setCampoFocado('nome')}
                    onBlur={() => setCampoFocado(null)}
                  />
                </View>
              </View>
            )}

            <View style={styles.campoContainer}>
              <Text style={styles.label}>E-mail</Text>
              <View style={[styles.inputBox, campoFocado === 'email' && styles.inputBoxFocado]}>
                <Ionicons name="mail-outline" size={19} color={corIcone('email')} />
                <TextInput
                  ref={emailRef}
                  style={styles.input}
                  placeholder="seuemail@email.com"
                  placeholderTextColor={CORES.placeholder}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="off" importantForAutofill="no"
                  returnKeyType="next"
                  submitBehavior="submit"
                  onSubmitEditing={() => { if (email.trim()) senhaRef.current?.focus(); }}
                  onFocus={() => setCampoFocado('email')}
                  onBlur={() => setCampoFocado(null)}
                />
              </View>
            </View>

            <View style={styles.campoContainer}>
              <Text style={styles.label}>Senha</Text>
              <View style={[styles.inputBox, campoFocado === 'senha' && styles.inputBoxFocado]}>
                <Ionicons name="lock-closed-outline" size={19} color={corIcone('senha')} />
                <TextInput
                  ref={senhaRef}
                  style={styles.input}
                  placeholder="Digite sua senha"
                  placeholderTextColor={CORES.placeholder}
                  value={senha}
                  onChangeText={setSenha}
                  secureTextEntry={!mostrarSenha} autoComplete="off" importantForAutofill="no"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="go"
                  onSubmitEditing={() => { if (senha) continuar(); }}
                  onFocus={() => setCampoFocado('senha')}
                  onBlur={() => setCampoFocado(null)}
                />

                <TouchableOpacity
                  onPress={() => setMostrarSenha(!mostrarSenha)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  accessibilityLabel={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  <Ionicons
                    name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={CORES.textoSuave}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {ehLogin && (
              <TouchableOpacity
                style={styles.lembrarLinha}
                onPress={() => setManterConectado(!manterConectado)}
                activeOpacity={0.7}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: manterConectado }}
              >
                <Ionicons
                  name={manterConectado ? 'checkbox' : 'square-outline'}
                  size={22}
                  color={manterConectado ? CORES.primaria : CORES.placeholder}
                />
                <Text style={styles.lembrarTexto}>Manter conectado</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.botao, carregando && styles.botaoDesabilitado]}
              onPress={continuar}
              activeOpacity={0.85}
              disabled={carregando}
            >
              {carregando ? (
                <ActivityIndicator color={CORES.branco} />
              ) : (
                <>
                  <Text style={styles.textoBotao}>
                    {ehLogin ? 'Entrar' : 'Criar minha conta'}
                  </Text>
                  <Ionicons name="arrow-forward" size={18} color={CORES.branco} />
                </>
              )}
            </TouchableOpacity>

            <View style={styles.divisor}>
              <View style={styles.linha} />
              <Text style={styles.ou}>ou</Text>
              <View style={styles.linha} />
            </View>

            <View style={styles.alternarContainer}>
              <Text style={styles.textoAlternar}>
                {ehLogin ? 'Ainda não possui uma conta?' : 'Já possui uma conta?'}
              </Text>

              <TouchableOpacity onPress={alternarTela} style={styles.linkBotao}>
                <Text style={styles.link}>
                  {ehLogin ? 'Cadastre-se' : 'Fazer login'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.rodape}>
            <Patinha tamanho={18} cor={CORES.primaria} />
            <Text style={styles.rodapeTexto}>
              Feito com carinho para os seus melhores amigos.
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  carregandoFontes: {
    flex: 1,
    backgroundColor: CORES.fundo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: { flex: 1, backgroundColor: CORES.fundo },
  scroll: { flexGrow: 1, paddingBottom: 30 },
  cabecalho: {
    backgroundColor: CORES.primaria,
    alignItems: 'center',
    paddingTop: 64,
    paddingBottom: 84,
    paddingHorizontal: 24,
    overflow: 'hidden',
  },
  patinhaDecor: { position: 'absolute', opacity: 0.4 },
  logo: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: CORES.creme,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 4,
    borderColor: CORES.primariaClara,
  },
  tituloLogo: {
    fontFamily: FONTES.extraNegrito,
    fontSize: 30,
    color: CORES.branco,
    letterSpacing: 0.5,
  },
  subtituloLogo: {
    fontFamily: FONTES.regular,
    fontSize: 13,
    color: CORES.menta,
    textAlign: 'center',
    marginTop: 2,
    lineHeight: 20,
    maxWidth: 260,
  },
  onda: { position: 'absolute', bottom: -1, left: 0, right: 0 },
  conteudo: { paddingHorizontal: 22, marginTop: -50 },
  card: {
    backgroundColor: CORES.branco,
    borderRadius: 26,
    padding: 22,
    elevation: 6,
    shadowColor: CORES.primariaEscura,
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
  },
  abas: {
    flexDirection: 'row',
    backgroundColor: CORES.fundo,
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
  },
  aba: {
    flex: 1,
    height: 40,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  abaAtiva: { backgroundColor: CORES.primariaEscura },
  abaTexto: { fontFamily: FONTES.seminegrito, fontSize: 13, color: CORES.textoSuave },
  abaTextoAtivo: { color: CORES.branco },
  titulo: { fontFamily: FONTES.extraNegrito, fontSize: 21, color: CORES.texto },
  descricao: {
    fontFamily: FONTES.regular,
    fontSize: 13,
    color: CORES.textoSuave,
    marginBottom: 20,
    lineHeight: 20,
  },
  campoContainer: { marginBottom: 14 },
  label: {
    fontFamily: FONTES.seminegrito,
    fontSize: 13,
    color: CORES.texto,
    marginBottom: 6,
  },
  inputBox: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CAMPO_FUNDO,
    borderWidth: 1.5,
    borderColor: CORES.cremeEscuro,
    borderRadius: 14,
    paddingHorizontal: 14,
    gap: 10,
  },
  inputBoxFocado: { borderColor: CORES.primaria, backgroundColor: CORES.branco },
  input: {
    flex: 1,
    height: '100%',
    fontFamily: FONTES.regular,
    fontSize: 14,
    color: CORES.texto,
  },
  lembrarLinha: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: -2, marginBottom: 6 },
  lembrarTexto: { fontFamily: FONTES.media, fontSize: 13, color: CORES.texto },
  botao: {
    height: 54,
    flexDirection: 'row',
    gap: 8,
    backgroundColor: CORES.primariaEscura,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    elevation: 4,
    shadowColor: CORES.primariaEscura,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  botaoDesabilitado: { opacity: 0.6 },
  textoBotao: { fontFamily: FONTES.negrito, fontSize: 15, color: CORES.branco },
  divisor: { flexDirection: 'row', alignItems: 'center', marginVertical: 18 },
  linha: { flex: 1, height: 1, backgroundColor: CORES.borda },
  ou: {
    fontFamily: FONTES.media,
    fontSize: 12,
    color: CORES.placeholder,
    marginHorizontal: 12,
  },
  alternarContainer: { alignItems: 'center', gap: 8 },
  textoAlternar: { fontFamily: FONTES.regular, fontSize: 13, color: CORES.textoSuave },
  linkBotao: {
    backgroundColor: CORES.creme,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  link: { fontFamily: FONTES.negrito, fontSize: 14, color: CORES.primariaEscura },
  rodape: { alignItems: 'center', marginTop: 24, gap: 4 },
  rodapeTexto: {
    fontFamily: FONTES.regular,
    fontSize: 11,
    color: CORES.textoSuave,
    textAlign: 'center',
  },
});