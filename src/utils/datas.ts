// As datas são guardadas no banco no formato AAAA-MM-DD

export function paraISO(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export function deISO(iso: string): Date {
  const [ano, mes, dia] = iso.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

export function formatarData(iso?: string | null): string {
  if (!iso) return '';
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}

export function diasAte(iso: string): number {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  return Math.round((deISO(iso).getTime() - hoje.getTime()) / 86400000);
}

export type StatusVacina = 'em_dia' | 'proxima' | 'atrasada' | 'sem_reforco';

export function statusVacina(proximaDose?: string | null): { status: StatusVacina; texto: string } {
  if (!proximaDose) return { status: 'sem_reforco', texto: 'Sem reforço agendado' };
  const dias = diasAte(proximaDose);
  if (dias < 0) {
    return { status: 'atrasada', texto: dias === -1 ? 'Atrasada há 1 dia' : `Atrasada há ${-dias} dias` };
  }
  if (dias === 0) return { status: 'proxima', texto: 'Reforço é hoje' };
  if (dias <= 30) {
    return { status: 'proxima', texto: dias === 1 ? 'Reforço amanhã' : `Reforço em ${dias} dias` };
  }
  return { status: 'em_dia', texto: `Em dia • reforço em ${formatarData(proximaDose)}` };
}

export type StatusMedicamento = 'em_uso' | 'terminando' | 'finalizado' | 'futuro';

export function statusMedicamento(
  dataInicio: string,
  dataFim?: string | null
): { status: StatusMedicamento; texto: string } {
  if (diasAte(dataInicio) > 0) return { status: 'futuro', texto: `Começa em ${formatarData(dataInicio)}` };
  if (!dataFim) return { status: 'em_uso', texto: 'Uso contínuo' };
  const dias = diasAte(dataFim);
  if (dias < 0) return { status: 'finalizado', texto: `Finalizado em ${formatarData(dataFim)}` };
  if (dias === 0) return { status: 'terminando', texto: 'Último dia hoje' };
  if (dias <= 3) return { status: 'terminando', texto: dias === 1 ? 'Termina amanhã' : `Termina em ${dias} dias` };
  return { status: 'em_uso', texto: `Em uso até ${formatarData(dataFim)}` };
}

export type StatusConsulta = 'hoje' | 'futura' | 'passada';

export function statusConsulta(data: string, hora?: string | null): { status: StatusConsulta; texto: string } {
  const quando = hora ? ` às ${hora}` : '';
  const dias = diasAte(data);
  if (dias < 0) return { status: 'passada', texto: `${formatarData(data)}${quando}` };
  if (dias === 0) return { status: 'hoje', texto: `Hoje${quando}` };
  if (dias === 1) return { status: 'futura', texto: `Amanhã${quando}` };
  return { status: 'futura', texto: `Em ${dias} dias • ${formatarData(data)}${quando}` };
}