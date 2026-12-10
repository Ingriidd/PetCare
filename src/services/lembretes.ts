import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { proximosReforcos } from './vacinas';
import { proximasConsultas } from './consultas';
import { medicamentosTerminando } from './medicamentos';
import { racoesAcabando } from './racoes';
import { deISO } from '../utils/datas';

export interface ItemLembrete {
  id: string;
  tipo: 'vacina' | 'consulta' | 'medicamento' | 'racao';
  titulo: string;
  petNome: string;
  data: string;
  hora: string | null;
  detalhe: string;
}

const CANAL = 'lembretes';

// Mostra a notificação mesmo com o app aberto
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Reúne vacinas, consultas e medicamentos que precisam de atenção
export function listarLembretes(usuarioId: number): ItemLembrete[] {
  const itens: ItemLembrete[] = [];

  for (const v of proximosReforcos(usuarioId, 30)) {
    if (!v.proxima_dose) continue;
    itens.push({
      id: `vacina-${v.id}`,
      tipo: 'vacina',
      titulo: `Reforço: ${v.nome}`,
      petNome: v.pet_nome,
      data: v.proxima_dose,
      hora: null,
      detalhe: v.veterinario ?? 'Reforço de vacina',
    });
  }

  for (const c of proximasConsultas(usuarioId, 30)) {
    itens.push({
      id: `consulta-${c.id}`,
      tipo: 'consulta',
      titulo: c.motivo,
      petNome: c.pet_nome,
      data: c.data,
      hora: c.hora,
      detalhe: c.local ?? 'Consulta veterinária',
    });
  }

  for (const m of medicamentosTerminando(usuarioId, 7)) {
    if (!m.data_fim) continue;
    itens.push({
      id: `medicamento-${m.id}`,
      tipo: 'medicamento',
      titulo: `Fim do tratamento: ${m.nome}`,
      petNome: m.pet_nome,
      data: m.data_fim,
      hora: null,
      detalhe: [m.dosagem, m.frequencia].filter(Boolean).join(' • ') || 'Medicamento',
    });
  }

  for (const { racao, previsao } of racoesAcabando(usuarioId, 5)) {
    if (!previsao.dataFim) continue;
    itens.push({
      id: `racao-${racao.id}`,
      tipo: 'racao',
      titulo: `Ração acabando: ${racao.nome}`,
      petNome: racao.pet_nome,
      data: previsao.dataFim,
      hora: null,
      detalhe: 'Hora de comprar mais',
    });
  }
  return itens.sort((a, b) => `${a.data} ${a.hora ?? ''}`.localeCompare(`${b.data} ${b.hora ?? ''}`));
}

// Indica se o canal próprio do PetCare foi criado (senão, usamos o canal padrão do Android)
let canalPronto = false;

function opcoesCanal() {
  return canalPronto ? { channelId: CANAL } : {};
}

async function prepararPermissao(): Promise<boolean> {
  if (Platform.OS === 'android' && !canalPronto) {
    try {
      await Notifications.setNotificationChannelAsync(CANAL, {
        name: 'Lembretes do PetCare',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#2F6F68',
        sound: 'default',
      });
      canalPronto = true;
    } catch (error) {
      console.warn('Canal próprio indisponível, usando o canal padrão do Android:', error);
    }
  }
  const atual = await Notifications.getPermissionsAsync();
  if (atual.granted) return true;
  if (!atual.canAskAgain) return false;
  const pedido = await Notifications.requestPermissionsAsync();
  return pedido.granted;
}

function momento(dataISO: string, hora: string | null, diasAntes: number, horaPadrao: string): Date {
  const data = deISO(dataISO);
  data.setDate(data.getDate() - diasAntes);
  const [h, m] = (hora ?? horaPadrao).split(':').map(Number);
  data.setHours(h, m, 0, 0);
  return data;
}

// Apaga os avisos antigos e agenda de novo, de acordo com os dados atuais
export async function sincronizarNotificacoes(usuarioId: number): Promise<number> {
  const permitido = await prepararPermissao();
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!permitido) return 0;

  const avisos: { quando: Date; titulo: string; corpo: string }[] = [];

  for (const item of listarLembretes(usuarioId)) {
    if (item.tipo === 'consulta') {
      const horario = item.hora ? ` às ${item.hora}` : '';
      avisos.push({
        quando: momento(item.data, null, 1, '18:00'),
        titulo: `Consulta amanhã: ${item.petNome}`,
        corpo: `${item.titulo}${horario}`,
      });
      if (item.hora) {
        const duasHorasAntes = momento(item.data, item.hora, 0, item.hora);
        duasHorasAntes.setHours(duasHorasAntes.getHours() - 2);
        avisos.push({ quando: duasHorasAntes, titulo: `Consulta em 2 horas: ${item.petNome}`, corpo: item.titulo });
      } else {
        avisos.push({
          quando: momento(item.data, null, 0, '08:00'),
          titulo: `Consulta hoje: ${item.petNome}`,
          corpo: item.titulo,
        });
      }
    } else if (item.tipo === 'vacina') {
      avisos.push({
        quando: momento(item.data, null, 7, '09:00'),
        titulo: `Reforço em 7 dias: ${item.petNome}`,
        corpo: item.titulo,
      });
      avisos.push({
        quando: momento(item.data, null, 0, '09:00'),
        titulo: `Reforço de vacina hoje: ${item.petNome}`,
        corpo: item.titulo,
      });
    } else if (item.tipo === 'medicamento') {
      avisos.push({
        quando: momento(item.data, null, 0, '09:00'),
        titulo: `Último dia de tratamento: ${item.petNome}`,
        corpo: item.titulo,
      });
    }
  }

  for (const { racao, previsao } of racoesAcabando(usuarioId, 30)) {
    if (!previsao.dataFim) continue;
    avisos.push({
      quando: momento(previsao.dataFim, null, 3, '09:00'),
      titulo: `Ração acabando em 3 dias: ${racao.pet_nome}`,
      corpo: `${racao.nome}: hora de comprar mais`,
    });
    avisos.push({
      quando: momento(previsao.dataFim, null, 0, '09:00'),
      titulo: `A ração acaba hoje: ${racao.pet_nome}`,
      corpo: racao.nome,
    });
  }
  const agora = Date.now();
  let agendados = 0;
  for (const aviso of avisos) {
    if (aviso.quando.getTime() <= agora + 60000) continue;
    await Notifications.scheduleNotificationAsync({
      content: { title: aviso.titulo, body: aviso.corpo },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: aviso.quando,
        ...opcoesCanal(),
      },
    });
    agendados++;
  }
  return agendados;
}

export async function cancelarNotificacoes() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

// Mostra uma notificação em 5 segundos, para testar
export async function enviarNotificacaoTeste() {
  const permitido = await prepararPermissao();
  if (!permitido) throw new Error('PERMISSAO_NEGADA');
  await Notifications.scheduleNotificationAsync({
    content: { title: 'PetCare', body: 'Os lembretes estão funcionando!' },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      ...opcoesCanal(),
    },
  });
}