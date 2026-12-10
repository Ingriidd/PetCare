import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { Image } from 'react-native';
import type { CategoriaBusca } from './locais';

import Patinha from '../components/Patinha';
import IlustracaoPet from '../components/IlustracaoPet';
import { CORES } from '../theme/cores';
import { FONTES } from '../theme/fontes';

type NomeIcone = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

interface DashboardProps {
  nome: string;
  onSair: () => void;
  onAbrirPets: () => void;
  onAbrirPerfil: () => void;
  onAbrirVacinas: () => void;
  onAbrirMedicamentos: () => void;
  onAbrirConsultas: () => void;
  onAbrirLembretes: () => void;
  onAbrirRacoes: () => void;
  quantidadeLembretes: number;
  onAbrirPertoDeVoce: (categoria: CategoriaBusca) => void;
  foto?: string | null;
}

interface Atalho {
  icone: NomeIcone;
  titulo: string;
  descricao: string;
  corFundo: string;
  disponivel: boolean;
  acao?: () => void;
}

export default function Dashboard({
  nome,
  onSair,
  onAbrirPets,
  onAbrirPerfil,
  foto,
  onAbrirVacinas,
  onAbrirMedicamentos,
  onAbrirPertoDeVoce,
  onAbrirConsultas,
  onAbrirLembretes,
  quantidadeLembretes,
  onAbrirRacoes,
}: DashboardProps) {
  const primeiroNome = nome.trim().split(' ')[0] || 'Tutor';
  const inicial = primeiroNome.charAt(0).toUpperCase();
  const textoLembretes =
    quantidadeLembretes > 0
      ? `  nos próximos dias. Toque para ver.`
      : 'Nenhum cuidado pendente nos próximos dias.';

  function emBreve(titulo: string) {
    Alert.alert(
      titulo,
      'Esta funcionalidade está em desenvolvimento e chegará em breve.'
    );
  }

  function confirmarSaida() {
    Alert.alert('Sair da conta', 'Deseja realmente sair?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: onSair },
    ]);
  }

  const atalhos: Atalho[] = [
    {
      icone: 'paw',
      titulo: 'Meus pets',
      descricao: 'Cadastre e acompanhe seus animais',
      corFundo: CORES.menta,
      disponivel: true,
      acao: onAbrirPets,
    },
    {
      icone: 'needle',
      titulo: 'Vacinas',
      descricao: 'Carteira de vacinação',
      corFundo: CORES.creme,
      disponivel: true,
      acao: onAbrirVacinas,
    },
    {
      icone: 'pill',
      titulo: 'Medicamentos',
      descricao: 'Cuidados e horários',
      corFundo: CORES.creme,
      disponivel: true,
      acao: onAbrirMedicamentos,
    },
    {
      icone: 'stethoscope',
      titulo: 'Consultas',
      descricao: 'Histórico e agenda',
      corFundo: CORES.menta,
      disponivel: true,
      acao: onAbrirConsultas,
    },
  ];

  const pertoDeVoce: { icone: NomeIcone; titulo: string; categoria: CategoriaBusca }[] = [
    { icone: 'hospital-building', titulo: 'Veterinários', categoria: 'veterinarios' },
    { icone: 'storefront-outline', titulo: 'Pet shops', categoria: 'petshops' },
    { icone: 'ambulance', titulo: 'Emergência', categoria: 'emergencia' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.conteudoScroll}
      >
        <View style={styles.cabecalho}>
          <View style={[styles.patinhaDecor, { top: 30, right: 24, transform: [{ rotate: '20deg' }] }]}>
            <Patinha tamanho={46} cor={CORES.primariaClara} />
          </View>
          <View style={[styles.patinhaDecor, { top: 95, right: 110, transform: [{ rotate: '-15deg' }] }]}>
            <Patinha tamanho={28} cor={CORES.primariaClara} />
          </View>
          <View style={[styles.patinhaDecor, { top: 20, left: 150, transform: [{ rotate: '-30deg' }] }]}>
            <Patinha tamanho={22} cor={CORES.primariaClara} />
          </View>

          <View style={styles.cabecalhoLinha}>
            <TouchableOpacity
              style={styles.avatar}
              onPress={onAbrirPerfil}
              activeOpacity={0.85}
              accessibilityLabel="Abrir meu perfil"
            >
              {foto ? (
                <Image source={{ uri: foto }} style={styles.avatarFoto} />
              ) : (
                <Text style={styles.avatarTexto}>{inicial}</Text>
              )}
            </TouchableOpacity>

            <View style={styles.cabecalhoTextos}>
              <Text style={styles.saudacao}>Olá, {primeiroNome}!</Text>
              <Text style={styles.subtitulo}>Vamos cuidar de quem você ama?</Text>
            </View>

            <TouchableOpacity
              style={styles.botaoIcone}
              onPress={confirmarSaida}
              accessibilityLabel="Sair da conta"
            >
              <MaterialCommunityIcons name="logout" size={20} color={CORES.branco} />
            </TouchableOpacity>
          </View>

          <Svg
            width="100%"
            height={36}
            viewBox="0 0 400 36"
            preserveAspectRatio="none"
            style={styles.onda}
          >
            <Path d="M0 18 C 110 44, 290 -6, 400 18 L400 36 L0 36 Z" fill={CORES.fundo} />
          </Svg>
        </View>

        <View style={styles.conteudo}>
          <View style={styles.banner}>
            <View style={styles.bannerTexto}>
              <Text style={styles.bannerTitulo}>Cuidado em cada detalhe!</Text>
              <Text style={styles.bannerDescricao}>
                Organize a saúde e o bem-estar dos seus melhores amigos.
              </Text>

              <TouchableOpacity
                style={styles.bannerBotao}
                onPress={onAbrirPets}
                activeOpacity={0.85}
              >
                <Text style={styles.bannerBotaoTexto}>Ver meus pets</Text>
                <MaterialCommunityIcons name="arrow-right" size={16} color={CORES.branco} />
              </TouchableOpacity>
            </View>

            <View style={styles.bannerIlustracao}>
              <IlustracaoPet especie="cachorro" tamanho={74} />
            </View>
          </View>

          <Text style={styles.tituloSecao}>Meu espaço PetCare</Text>

          <View style={styles.grade}>
            {atalhos.map((item) => (
              <TouchableOpacity
                key={item.titulo}
                style={styles.card}
                activeOpacity={0.85}
                onPress={() => (item.disponivel && item.acao ? item.acao() : emBreve(item.titulo))}
              >
                <View style={styles.cardTopo}>
                  <View style={[styles.cardIcone, { backgroundColor: item.corFundo }]}>
                    <MaterialCommunityIcons name={item.icone} size={24} color={CORES.primariaEscura} />
                  </View>

                  {!item.disponivel && (
                    <View style={styles.selo}>
                      <Text style={styles.seloTexto}>Em breve</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.tituloCard}>{item.titulo}</Text>
                <Text style={styles.descricaoCard}>{item.descricao}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.secaoLinha}>
            <Text style={styles.tituloSecao}>Perto de você</Text>
          </View>

          <View style={styles.pertoLinha}>
            {pertoDeVoce.map((item) => (
              <TouchableOpacity
                key={item.titulo}
                style={styles.pertoCard}
                activeOpacity={0.85}
                onPress={() => onAbrirPertoDeVoce(item.categoria)}
              >
                <View style={styles.pertoIcone}>
                  <MaterialCommunityIcons name={item.icone} size={24} color={CORES.branco} />
                </View>
                <Text style={styles.pertoTexto}>{item.titulo}</Text>
              </TouchableOpacity>
            ))}
          </View>

<TouchableOpacity
            style={styles.lembrete}
            activeOpacity={0.85}
            onPress={onAbrirRacoes}
          >
            <View style={styles.lembreteIcone}>
              <MaterialCommunityIcons name="food-drumstick-outline" size={22} color={CORES.primariaEscura} />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.lembreteTitulo}>Controle de ração</Text>
              <Text style={styles.lembreteDescricao}>
                Saiba quando a ração vai acabar e onde ela é mais barata.
              </Text>
            </View>

            <MaterialCommunityIcons name="chevron-right" size={22} color={CORES.textoSuave} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.lembrete}
            activeOpacity={0.85}
            onPress={onAbrirLembretes}
          >
            <View style={styles.lembreteIcone}>
              <MaterialCommunityIcons name="bell-outline" size={22} color={CORES.primariaEscura} />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.lembreteTitulo}>Seus lembretes</Text>
              <Text style={styles.lembreteDescricao}>
                {textoLembretes}
              </Text>
            </View>

            <MaterialCommunityIcons name="chevron-right" size={22} color={CORES.textoSuave} />
          </TouchableOpacity>

          <View style={styles.rodape}>
            <Patinha tamanho={16} cor={CORES.primaria} />
            <Text style={styles.rodapeTexto}>PetCare • Feito com carinho</Text>
          </View>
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
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: CORES.creme,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: CORES.primariaClara,
  },
  avatarFoto: { width: 48, height: 48, borderRadius: 24 },
  avatarTexto: { fontSize: 22, fontFamily: FONTES.extraNegrito, color: CORES.primariaEscura },
  cabecalhoTextos: { flex: 1 },
  saudacao: { fontSize: 23, fontFamily: FONTES.extraNegrito, color: CORES.branco },
  subtitulo: { fontFamily: FONTES.regular, fontSize: 13, color: CORES.menta, marginTop: 3 },
  botaoIcone: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: CORES.primariaEscura,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onda: { position: 'absolute', bottom: -1, left: 0, right: 0 },
  conteudo: { paddingHorizontal: 22, marginTop: -30 },
  banner: {
    backgroundColor: CORES.creme,
    borderRadius: 24,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 28,
    borderWidth: 1,
    borderColor: CORES.cremeEscuro,
    elevation: 4,
    shadowColor: CORES.primariaEscura,
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },
  bannerTexto: { flex: 1 },
  bannerTitulo: { color: CORES.primariaEscura, fontSize: 18, fontFamily: FONTES.extraNegrito, marginBottom: 6 },
  bannerDescricao: { color: CORES.textoSuave, fontFamily: FONTES.regular, fontSize: 12, lineHeight: 18, marginBottom: 14 },
  bannerBotao: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: CORES.primariaEscura,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  bannerBotaoTexto: { color: CORES.branco, fontSize: 13, fontFamily: FONTES.negrito },
  bannerIlustracao: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: CORES.branco,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  secaoLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 28,
  },
  tituloSecao: { color: CORES.texto, fontSize: 18, fontFamily: FONTES.extraNegrito, marginBottom: 14 },
  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
  },
  card: {
    width: '48%',
    minHeight: 140,
    backgroundColor: CORES.branco,
    borderRadius: 20,
    padding: 16,
    elevation: 2,
    shadowColor: CORES.primariaEscura,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  cardTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  cardIcone: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selo: {
    backgroundColor: CORES.creme,
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  seloTexto: { color: CORES.primariaEscura, fontSize: 9, fontFamily: FONTES.extraNegrito },
  tituloCard: { fontSize: 15, fontFamily: FONTES.extraNegrito, color: CORES.texto, marginBottom: 4 },
  descricaoCard: { fontFamily: FONTES.regular, fontSize: 11, color: CORES.textoSuave, lineHeight: 16 },
  pertoLinha: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  pertoCard: {
    flex: 1,
    backgroundColor: CORES.branco,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    gap: 10,
    elevation: 2,
    shadowColor: CORES.primariaEscura,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  pertoIcone: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: CORES.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pertoTexto: { fontSize: 12, fontFamily: FONTES.negrito, color: CORES.texto, textAlign: 'center' },
  lembrete: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CORES.branco,
    borderRadius: 20,
    padding: 16,
    marginTop: 28,
    gap: 13,
    borderLeftWidth: 4,
    borderLeftColor: CORES.primaria,
  },
  lembreteIcone: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: CORES.creme,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lembreteTitulo: { color: CORES.texto, fontSize: 15, fontFamily: FONTES.extraNegrito },
  lembreteDescricao: { color: CORES.textoSuave, fontFamily: FONTES.regular, fontSize: 11, lineHeight: 17, marginTop: 4 },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 28,
  },
  rodapeTexto: { color: CORES.textoSuave, fontFamily: FONTES.regular, fontSize: 11 },
});