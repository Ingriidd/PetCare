import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

import {
  provedorLocais,
  CategoriaBusca,
  Coordenadas,
  Local,
  obterLocalizacaoAtual,
  buscarCoordenadasPorTexto,
  formatarDistancia,
  abrirNoMapa,
  abrirRota,
  ligar,
} from '../services/locais';
import { buscarPerfil } from '../services/auth';
import Patinha from '../components/Patinha';
import { CORES } from '../theme/cores';
import { FONTES } from '../theme/fontes';

type NomeIcone = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

interface PertoDeVoceProps {
  usuarioId: number;
  categoriaInicial: CategoriaBusca;
  onVoltar: () => void;
}

const CATEGORIAS: { valor: CategoriaBusca; titulo: string; icone: NomeIcone }[] = [
  { valor: 'veterinarios', titulo: 'Veterinários', icone: 'hospital-building' },
  { valor: 'petshops', titulo: 'Pet shops', icone: 'storefront-outline' },
  { valor: 'emergencia', titulo: 'Emergência', icone: 'ambulance' },
];
const RAIOS = [2, 5, 10, 20];
const CAMPO_FUNDO = '#FFFAEC';

export default function PertoDeVoce({ usuarioId, categoriaInicial, onVoltar }: PertoDeVoceProps) {
  const [categoria, setCategoria] = useState<CategoriaBusca>(categoriaInicial);
  const [raio, setRaio] = useState(5);
  const [origem, setOrigem] = useState<{ coordenadas: Coordenadas; descricao: string } | null>(null);
  const [textoBusca, setTextoBusca] = useState('');
  const [locais, setLocais] = useState<Local[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [buscou, setBuscou] = useState(false);

  useEffect(() => {
    try {
      const perfil = buscarPerfil(usuarioId);
      if (perfil?.cidade) setTextoBusca(perfil.cidade);
    } catch (error) {
      console.warn('Não foi possível ler a cidade do perfil:', error);
    }
  }, [usuarioId]);

  useEffect(() => {
    if (!origem) return;
    let cancelado = false;

    (async () => {
      setCarregando(true);
      setErro(null);
      try {
        const resultado = await provedorLocais.buscarProximos(origem.coordenadas, categoria, raio * 1000);
        if (!cancelado) {
          setLocais(resultado);
          setBuscou(true);
        }
      } catch (error) {
        console.error('Erro ao buscar locais:', error);
        if (!cancelado) {
          setLocais([]);
          setErro('Não foi possível buscar agora. Verifique sua internet e tente novamente.');
        }
      } finally {
        if (!cancelado) setCarregando(false);
      }
    })();

    return () => {
      cancelado = true;
    };
  }, [origem, categoria, raio]);

  async function usarLocalizacao() {
    setErro(null);
    setCarregando(true);
    try {
      const coordenadas = await obterLocalizacaoAtual();
      setOrigem({ coordenadas, descricao: 'Sua localização atual' });
    } catch (error) {
      setCarregando(false);
      if (error instanceof Error && error.message === 'PERMISSAO_NEGADA') {
        setErro('Sem permissão de localização. Você pode pesquisar por cidade ou CEP abaixo.');
      } else {
        console.error('Erro ao obter localização:', error);
        setErro('Não foi possível obter sua localização. Tente pesquisar por cidade ou CEP.');
      }
    }
  }

  async function pesquisar() {
    if (!textoBusca.trim()) {
      Alert.alert('Atenção', 'Digite uma cidade, bairro ou CEP.');
      return;
    }
    setErro(null);
    setCarregando(true);
    try {
      const resultado = await buscarCoordenadasPorTexto(textoBusca);
      if (!resultado) {
        setCarregando(false);
        setErro('Não encontramos esse endereço. Confira o CEP ou tente o nome da cidade.');
        return;
      }
      setOrigem(resultado);
    } catch (error) {
      console.error('Erro ao pesquisar endereço:', error);
      setCarregando(false);
      setErro('Não foi possível pesquisar agora. Verifique sua internet e tente novamente.');
    }
  }

  function trocarOrigem() {
    setOrigem(null);
    setLocais([]);
    setBuscou(false);
    setErro(null);
  }

  async function abrir(acao: () => Promise<unknown>) {
    try {
      await acao();
    } catch (error) {
      console.error('Erro ao abrir link:', error);
      Alert.alert('Erro', 'Não foi possível abrir este recurso no celular.');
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
          <View style={[styles.patinhaDecor, { top: 40, right: 30, transform: [{ rotate: '20deg' }] }]}>
            <Patinha tamanho={40} cor={CORES.primariaClara} />
          </View>

          <View style={styles.cabecalhoLinha}>
            <TouchableOpacity style={styles.botaoIcone} onPress={onVoltar} accessibilityLabel="Voltar">
              <MaterialCommunityIcons name="arrow-left" size={22} color={CORES.branco} />
            </TouchableOpacity>
            <View style={styles.cabecalhoTextos}>
              <Text style={styles.titulo}>Perto de você</Text>
              <Text style={styles.subtitulo}>Clínicas, pet shops e emergências</Text>
            </View>
          </View>

          <View style={styles.abas}>
            {CATEGORIAS.map((c) => {
              const ativa = c.valor === categoria;
              return (
                <TouchableOpacity
                  key={c.valor}
                  style={[styles.aba, ativa && styles.abaAtiva]}
                  onPress={() => setCategoria(c.valor)}
                  activeOpacity={0.85}
                >
                  <MaterialCommunityIcons
                    name={c.icone}
                    size={16}
                    color={ativa ? CORES.primariaEscura : CORES.menta}
                  />
                  <Text style={[styles.abaTexto, ativa && styles.abaTextoAtivo]}>{c.titulo}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Svg width="100%" height={36} viewBox="0 0 400 36" preserveAspectRatio="none" style={styles.onda}>
            <Path d="M0 18 C 110 44, 290 -6, 400 18 L400 36 L0 36 Z" fill={CORES.fundo} />
          </Svg>
        </View>

        <View style={styles.conteudo}>
          {categoria === 'emergencia' && (
            <View style={styles.aviso}>
              <MaterialCommunityIcons name="alert-circle-outline" size={20} color={CORES.perigo} />
              <Text style={styles.avisoTexto}>
                Em uma emergência, ligue antes para confirmar o atendimento. As informações vêm do
                OpenStreetMap e podem estar incompletas ou desatualizadas.
              </Text>
            </View>
          )}

          {!origem ? (
            <View style={styles.card}>
              <Text style={styles.cardTitulo}>De onde você quer buscar?</Text>

              <TouchableOpacity
                style={styles.botaoPrincipal}
                onPress={usarLocalizacao}
                activeOpacity={0.85}
                disabled={carregando}
              >
                <MaterialCommunityIcons name="crosshairs-gps" size={20} color={CORES.branco} />
                <Text style={styles.botaoPrincipalTexto}>Usar minha localização</Text>
              </TouchableOpacity>

              <View style={styles.divisor}>
                <View style={styles.linhaDivisor} />
                <Text style={styles.ou}>ou</Text>
                <View style={styles.linhaDivisor} />
              </View>

              <Text style={styles.label}>Cidade, bairro ou CEP</Text>
              <View style={styles.linha}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  value={textoBusca}
                  onChangeText={setTextoBusca}
                  placeholder="Ex.: Belo Horizonte ou 30130-000"
                  placeholderTextColor={CORES.placeholder}
                  autoComplete="off"
                  importantForAutofill="no"
                  returnKeyType="search"
                  onSubmitEditing={() => {
                    if (textoBusca.trim()) pesquisar();
                  }}
                />
                <TouchableOpacity
                  style={styles.botaoBuscar}
                  onPress={pesquisar}
                  disabled={carregando}
                  accessibilityLabel="Pesquisar"
                >
                  <MaterialCommunityIcons name="magnify" size={24} color={CORES.branco} />
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.origem}>
              <MaterialCommunityIcons name="map-marker" size={20} color={CORES.primaria} />
              <Text style={styles.origemTexto} numberOfLines={2}>
                Buscando perto de: {origem.descricao}
              </Text>
              <TouchableOpacity onPress={trocarOrigem}>
                <Text style={styles.origemTrocar}>Trocar</Text>
              </TouchableOpacity>
            </View>
          )}

          {origem && (
            <View style={styles.raios}>
              <Text style={styles.raiosTexto}>Raio:</Text>
              {RAIOS.map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[styles.raio, r === raio && styles.raioAtivo]}
                  onPress={() => setRaio(r)}
                >
                  <Text style={[styles.raioTexto, r === raio && styles.raioTextoAtivo]}>{r} km</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {erro && (
            <View style={styles.erro}>
              <MaterialCommunityIcons name="information-outline" size={18} color={CORES.perigo} />
              <Text style={styles.erroTexto}>{erro}</Text>
            </View>
          )}

          {carregando && (
            <View style={styles.carregando}>
              <ActivityIndicator color={CORES.primaria} />
              <Text style={styles.carregandoTexto}>Buscando...</Text>
            </View>
          )}

          {!carregando && buscou && locais.length === 0 && !erro && (
            <View style={styles.card}>
              <Text style={styles.cardTitulo}>Nada encontrado em {raio} km</Text>
              <Text style={styles.vazioTexto}>
                Tente aumentar o raio. O OpenStreetMap ainda não tem todos os estabelecimentos
                cadastrados, então alguns lugares podem não aparecer.
              </Text>
            </View>
          )}

          {!carregando &&
            locais.map((local) => (
              <View key={local.id} style={styles.card}>
                <View style={styles.cardLinha}>
                  <View style={styles.cardIcone}>
                    <MaterialCommunityIcons
                      name={local.tipo === 'petshop' ? 'storefront-outline' : 'hospital-building'}
                      size={22}
                      color={CORES.branco}
                    />
                  </View>
                  <View style={styles.cardTextos}>
                    <Text style={styles.localNome}>{local.nome}</Text>
                    <Text style={styles.localDistancia}>
                      {formatarDistancia(local.distanciaKm)} em linha reta
                    </Text>
                  </View>
                </View>

                <View style={styles.info}>
                  <MaterialCommunityIcons name="map-marker-outline" size={16} color={CORES.textoSuave} />
                  <Text style={styles.infoTexto}>{local.endereco ?? 'Endereço não cadastrado'}</Text>
                </View>
                <View style={styles.info}>
                  <MaterialCommunityIcons name="clock-outline" size={16} color={CORES.textoSuave} />
                  <Text style={styles.infoTexto}>
                    {local.horario ?? 'Horário não informado — ligue antes'}
                  </Text>
                </View>
                {local.telefone ? (
                  <View style={styles.info}>
                    <MaterialCommunityIcons name="phone-outline" size={16} color={CORES.textoSuave} />
                    <Text style={styles.infoTexto}>{local.telefone}</Text>
                  </View>
                ) : null}

                {(local.aberto24h || local.atendeEmergencia) && (
                  <View style={styles.selos}>
                    {local.aberto24h && (
                      <View style={[styles.selo, { backgroundColor: '#DDF1EC' }]}>
                        <Text style={[styles.seloTexto, { color: CORES.primariaEscura }]}>
                          24 horas (segundo o OpenStreetMap)
                        </Text>
                      </View>
                    )}
                    {local.atendeEmergencia && (
                      <View style={[styles.selo, { backgroundColor: '#FBE4E3' }]}>
                        <Text style={[styles.seloTexto, { color: CORES.perigo }]}>
                          Atende emergências (segundo o OpenStreetMap)
                        </Text>
                      </View>
                    )}
                  </View>
                )}

                <View style={styles.acoes}>
                  <TouchableOpacity style={styles.botaoAcao} onPress={() => abrir(() => abrirNoMapa(local))}>
                    <MaterialCommunityIcons name="map-outline" size={17} color={CORES.primaria} />
                    <Text style={styles.botaoAcaoTexto}>Mapa</Text>
                  </TouchableOpacity>
                  <View style={styles.acoesDivisor} />
                  <TouchableOpacity style={styles.botaoAcao} onPress={() => abrir(() => abrirRota(local))}>
                    <MaterialCommunityIcons name="directions" size={17} color={CORES.primaria} />
                    <Text style={styles.botaoAcaoTexto}>Rota</Text>
                  </TouchableOpacity>
                  {local.telefone ? (
                    <>
                      <View style={styles.acoesDivisor} />
                      <TouchableOpacity
                        style={styles.botaoAcao}
                        onPress={() => abrir(() => ligar(local.telefone as string))}
                      >
                        <MaterialCommunityIcons name="phone" size={17} color={CORES.primaria} />
                        <Text style={styles.botaoAcaoTexto}>Ligar</Text>
                      </TouchableOpacity>
                    </>
                  ) : null}
                </View>
              </View>
            ))}

          <Text style={styles.creditos}>
            Dados: © colaboradores do OpenStreetMap • Fonte: {provedorLocais.nome}
          </Text>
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
  abas: { flexDirection: 'row', gap: 6, marginTop: 18 },
  aba: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: CORES.primariaEscura,
  },
  abaAtiva: { backgroundColor: CORES.creme },
  abaTexto: { fontFamily: FONTES.seminegrito, fontSize: 12, color: CORES.menta },
  abaTextoAtivo: { color: CORES.primariaEscura },
  onda: { position: 'absolute', bottom: -1, left: 0, right: 0 },
  conteudo: { paddingHorizontal: 22, marginTop: -26 },
  aviso: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#FBE4E3',
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
  },
  avisoTexto: { flex: 1, fontFamily: FONTES.media, fontSize: 12, color: CORES.perigo, lineHeight: 18 },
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
  cardTitulo: { fontFamily: FONTES.extraNegrito, fontSize: 16, color: CORES.texto, marginBottom: 12 },
  botaoPrincipal: {
    height: 52,
    flexDirection: 'row',
    gap: 8,
    backgroundColor: CORES.primariaEscura,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoPrincipalTexto: { fontFamily: FONTES.negrito, fontSize: 15, color: CORES.branco },
  divisor: { flexDirection: 'row', alignItems: 'center', marginVertical: 14 },
  linhaDivisor: { flex: 1, height: 1, backgroundColor: CORES.borda },
  ou: { fontFamily: FONTES.media, fontSize: 12, color: CORES.placeholder, marginHorizontal: 12 },
  label: { fontFamily: FONTES.seminegrito, fontSize: 13, color: CORES.texto, marginBottom: 6 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 8 },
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
  botaoBuscar: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: CORES.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
  origem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: CORES.branco,
    borderRadius: 16,
    padding: 12,
    elevation: 2,
  },
  origemTexto: { flex: 1, fontFamily: FONTES.media, fontSize: 13, color: CORES.texto },
  origemTrocar: { fontFamily: FONTES.negrito, fontSize: 13, color: CORES.primaria },
  raios: { flexDirection: 'row', alignItems: 'center', gap: 6, marginVertical: 12 },
  raiosTexto: { fontFamily: FONTES.seminegrito, fontSize: 12, color: CORES.textoSuave },
  raio: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: CORES.branco,
    borderWidth: 1,
    borderColor: CORES.borda,
  },
  raioAtivo: { backgroundColor: CORES.primariaEscura, borderColor: CORES.primariaEscura },
  raioTexto: { fontFamily: FONTES.media, fontSize: 12, color: CORES.primariaEscura },
  raioTextoAtivo: { color: CORES.branco },
  erro: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#FBE4E3',
    borderRadius: 14,
    padding: 12,
    marginTop: 12,
    marginBottom: 6,
  },
  erroTexto: { flex: 1, fontFamily: FONTES.media, fontSize: 12, color: CORES.perigo },
  carregando: { alignItems: 'center', paddingVertical: 24, gap: 8 },
  carregandoTexto: { fontFamily: FONTES.media, fontSize: 13, color: CORES.textoSuave },
  vazioTexto: { fontFamily: FONTES.regular, fontSize: 13, color: CORES.textoSuave, lineHeight: 19 },
  cardLinha: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  cardIcone: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: CORES.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTextos: { flex: 1 },
  localNome: { fontFamily: FONTES.extraNegrito, fontSize: 15, color: CORES.texto },
  localDistancia: { fontFamily: FONTES.media, fontSize: 12, color: CORES.primaria },
  info: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 6 },
  infoTexto: { flex: 1, fontFamily: FONTES.regular, fontSize: 12, color: CORES.texto, lineHeight: 17 },
  selos: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  selo: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
  seloTexto: { fontFamily: FONTES.seminegrito, fontSize: 11 },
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
  creditos: {
    fontFamily: FONTES.regular,
    fontSize: 10,
    color: CORES.textoSuave,
    textAlign: 'center',
    marginTop: 10,
  },
});