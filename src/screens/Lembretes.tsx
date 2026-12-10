import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, StatusBar, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

import { ItemLembrete, listarLembretes, enviarNotificacaoTeste } from '../services/lembretes';
import { diasAte, formatarData } from '../utils/datas';
import Patinha from '../components/Patinha';
import { CORES } from '../theme/cores';
import { FONTES } from '../theme/fontes';

type NomeIcone = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

interface LembretesProps {
  usuarioId: number;
  onVoltar: () => void;
}

const ICONES: Record<ItemLembrete['tipo'], NomeIcone> = {
  vacina: 'needle',
  consulta: 'stethoscope',
  medicamento: 'pill',
  racao: 'food-drumstick-outline',
};

function textoQuando(item: ItemLembrete): string {
  const dias = diasAte(item.data);
  const horario = item.hora ? ` às ${item.hora}` : '';
  if (dias < 0) return `Atrasado desde ${formatarData(item.data)}`;
  if (dias === 0) return `Hoje${horario}`;
  if (dias === 1) return `Amanhã${horario}`;
  return `${formatarData(item.data)}${horario} • em ${dias} dias`;
}

export default function Lembretes({ usuarioId, onVoltar }: LembretesProps) {
  const [itens, setItens] = useState<ItemLembrete[]>([]);

  useEffect(() => {
    try {
      setItens(listarLembretes(usuarioId));
    } catch (error) {
      console.error('Erro ao carregar lembretes:', error);
      Alert.alert('Erro', 'Não foi possível carregar os lembretes.');
    }
  }, [usuarioId]);

  async function testar() {
    try {
      await enviarNotificacaoTeste();
      Alert.alert('Pronto!', 'Em 5 segundos deve aparecer uma notificação do PetCare.');
    } catch (error) {
      if (error instanceof Error && error.message === 'PERMISSAO_NEGADA') {
        Alert.alert('Permissão necessária', 'Permita as notificações do app nas configurações do celular.');
      } else {
        console.error('Erro na notificação de teste:', error);
        Alert.alert('Erro', 'Não foi possível enviar a notificação de teste.');
      }
    }
  }

  const atrasados = itens.filter((i) => diasAte(i.data) < 0);
  const hoje = itens.filter((i) => diasAte(i.data) === 0);
  const proximos = itens.filter((i) => diasAte(i.data) > 0);

  function renderizarSecao(titulo: string, lista: ItemLembrete[], corDestaque: string) {
    if (lista.length === 0) return null;
    return (
      <>
        <Text style={styles.secao}>
          {titulo} ({lista.length})
        </Text>
        {lista.map((item) => (
          <View key={item.id} style={[styles.card, { borderLeftColor: corDestaque }]}>
            <View style={styles.cardIcone}>
              <MaterialCommunityIcons name={ICONES[item.tipo]} size={22} color={CORES.primariaEscura} />
            </View>
            <View style={styles.cardTextos}>
              <Text style={styles.itemTitulo}>{item.titulo}</Text>
              <Text style={styles.itemPet}>{item.petNome}</Text>
              <Text style={styles.itemDetalhe}>{item.detalhe}</Text>
              <Text style={[styles.itemQuando, { color: corDestaque }]}>{textoQuando(item)}</Text>
            </View>
          </View>
        ))}
      </>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.conteudoScroll}>
        <View style={styles.cabecalho}>
          <View style={[styles.patinhaDecor, { top: 40, right: 30, transform: [{ rotate: '20deg' }] }]}>
            <Patinha tamanho={40} cor={CORES.primariaClara} />
          </View>

          <View style={styles.cabecalhoLinha}>
            <TouchableOpacity style={styles.botaoIcone} onPress={onVoltar} accessibilityLabel="Voltar">
              <MaterialCommunityIcons name="arrow-left" size={22} color={CORES.branco} />
            </TouchableOpacity>
            <View style={styles.cabecalhoTextos}>
              <Text style={styles.titulo}>Lembretes</Text>
              <Text style={styles.subtitulo}>Próximos cuidados de todos os pets</Text>
            </View>
          </View>

          <Svg width="100%" height={36} viewBox="0 0 400 36" preserveAspectRatio="none" style={styles.onda}>
            <Path d="M0 18 C 110 44, 290 -6, 400 18 L400 36 L0 36 Z" fill={CORES.fundo} />
          </Svg>
        </View>

        <View style={styles.conteudo}>
          {itens.length === 0 ? (
            <View style={styles.vazio}>
              <View style={styles.vazioIcone}>
                <MaterialCommunityIcons name="bell-check-outline" size={34} color={CORES.primaria} />
              </View>
              <Text style={styles.vazioTitulo}>Tudo em dia!</Text>
              <Text style={styles.vazioTexto}>
                Nenhum reforço, consulta ou fim de tratamento nos próximos dias.
              </Text>
            </View>
          ) : (
            <>
              {renderizarSecao('Atrasados', atrasados, CORES.perigo)}
              {renderizarSecao('Hoje', hoje, '#C99A1E')}
              {renderizarSecao('Próximos dias', proximos, CORES.primaria)}
            </>
          )}

          <View style={styles.info}>
            <MaterialCommunityIcons name="bell-ring-outline" size={20} color={CORES.primaria} />
            <Text style={styles.infoTexto}>
              Você recebe avisos no celular: consultas na véspera às 18h e 2 horas antes; reforços de
              vacina 7 dias antes e no dia; fim de tratamento no último dia; ração 3 dias antes de acabar.
            </Text>
          </View>

          <TouchableOpacity style={styles.botaoPrincipal} onPress={testar} activeOpacity={0.85}>
            <MaterialCommunityIcons name="bell-outline" size={20} color={CORES.branco} />
            <Text style={styles.botaoPrincipalTexto}>Testar notificação</Text>
          </TouchableOpacity>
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
  onda: { position: 'absolute', bottom: -1, left: 0, right: 0 },
  conteudo: { paddingHorizontal: 22, marginTop: -26 },
  secao: { fontFamily: FONTES.extraNegrito, fontSize: 16, color: CORES.texto, marginTop: 14, marginBottom: 10 },
  card: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: CORES.branco,
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    elevation: 2,
  },
  cardIcone: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: CORES.creme,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTextos: { flex: 1 },
  itemTitulo: { fontFamily: FONTES.extraNegrito, fontSize: 15, color: CORES.texto },
  itemPet: { fontFamily: FONTES.seminegrito, fontSize: 12, color: CORES.primaria },
  itemDetalhe: { fontFamily: FONTES.regular, fontSize: 12, color: CORES.textoSuave },
  itemQuando: { fontFamily: FONTES.seminegrito, fontSize: 12, marginTop: 4 },
  vazio: {
    backgroundColor: CORES.branco,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginBottom: 14,
    elevation: 3,
  },
  vazioIcone: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: CORES.menta,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  vazioTitulo: { fontFamily: FONTES.extraNegrito, fontSize: 17, color: CORES.texto },
  vazioTexto: {
    fontFamily: FONTES.regular,
    fontSize: 13,
    color: CORES.textoSuave,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 6,
  },
  info: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: CORES.branco,
    borderRadius: 16,
    padding: 14,
    marginTop: 8,
  },
  infoTexto: { flex: 1, fontFamily: FONTES.regular, fontSize: 12, color: CORES.texto, lineHeight: 18 },
  botaoPrincipal: {
    height: 54,
    flexDirection: 'row',
    gap: 8,
    backgroundColor: CORES.primariaEscura,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  botaoPrincipalTexto: { fontFamily: FONTES.negrito, fontSize: 15, color: CORES.branco },
});