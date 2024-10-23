// src/utils/generateReportData.ts

export interface EventData {
    id: string;
    alunoNome: string;
    pacienteNome: string;
    dataSolicitada: string;
    periodo: string;
    category: string; // Disciplina
    horarioSolicitado: string; // Formato HH:MM
    presenceStatus: 'present' | 'absent' | 'Não Validado';
    // Adicione outros campos conforme necessário
  }
  
  export interface ReportData {
    totalEvents: number;
    totalPresent: number;
    totalAbsent: number;
    totalNotValidated: number;
    eventsByDiscipline: { [key: string]: number };
  }
  
  export const generateReportData = (events: EventData[]): ReportData => {
    const report: ReportData = {
      totalEvents: events.length,
      totalPresent: 0,
      totalAbsent: 0,
      totalNotValidated: 0,
      eventsByDiscipline: {},
    };
  
    events.forEach((event) => {
      // Contagem de presença
      if (event.presenceStatus === 'present') {
        report.totalPresent += 1;
      } else if (event.presenceStatus === 'absent') {
        report.totalAbsent += 1;
      } else {
        report.totalNotValidated += 1;
      }
  
      // Contagem por disciplina
      if (event.category) {
        if (report.eventsByDiscipline[event.category]) {
          report.eventsByDiscipline[event.category] += 1;
        } else {
          report.eventsByDiscipline[event.category] = 1;
        }
      }
    });
  
    return report;
  };
  