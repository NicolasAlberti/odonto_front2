// src/pages/api/googleSheets.ts

import type { NextApiRequest, NextApiResponse } from 'next';
import { google } from 'googleapis';

const GOOGLE_SHEETS_CLIENT_EMAIL = process.env.GOOGLE_SHEETS_CLIENT_EMAIL!;
const GOOGLE_SHEETS_PRIVATE_KEY = process.env.GOOGLE_SHEETS_PRIVATE_KEY!.replace(/\\n/g, '\n');
const GOOGLE_SHEETS_SPREADSHEET_ID = '1DwqHP2Bbh40IOBV37Pvesmyv0TPCg0Gjth47vIQVw7o';

interface EventData {
  id: string;
  title: string;
  start: string;
  end: string;
  description?: string;
  location?: string;
  category?: string;
  pacienteNome?: string;
  presenceStatus?: 'present' | 'absent' | 'FJ' | 'Não Validado';
  dataSolicitada?: string;
  periodo?: string;
  horarioSolicitado?: string;
  alunoNome?: string;
  check?: string;
}

interface Solicitation {
  id: string;
  alunoNome: string;
  periodo: string;
  disciplina: string;
  dataSolicitada: string;
  horarioSolicitado: string;
  observacoes: string;
}

interface LockData {
  type: 'day' | 'time';
  date: string;
  startTime?: string;
  endTime?: string;
}

const VINCULOS_FIELD_TO_COLUMN: { [key: string]: string } = {
  alunoNome: 'A',
  pacienteNome: 'B',
  dataSolicitada: 'C',
  periodo: 'D',
  disciplina: 'E',
  horarioSolicitado: 'F',
  presenceStatus: 'G',
  check: 'H',
};

const SOLICITACAO_FIELD_TO_COLUMN: { [key: string]: string } = {
  markedAsVinculated: 'M',
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const sheets = google.sheets('v4');
  const { method } = req;
  const tab = (req.query.tab || req.body.tab) as string;
  const { format, events } = req.query;

  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: GOOGLE_SHEETS_CLIENT_EMAIL,
      private_key: GOOGLE_SHEETS_PRIVATE_KEY,
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  const authClient = await auth.getClient();

  try {
    if (tab === 'LOCKED_DATES') {
      if (method === 'GET') {
        const range = 'LOCKED_DATES!A2:E';
        const response = await sheets.spreadsheets.values.get({
          auth: authClient,
          spreadsheetId: GOOGLE_SHEETS_SPREADSHEET_ID,
          range,
        });

        const rows = response.data.values || [];
        const locks: LockData[] = rows
          .filter((row) => row[4] === 'SIM')
          .map((row) => {
            return {
              type: row[0],
              date: row[1],
              startTime: row[2] || undefined,
              endTime: row[3] || undefined,
            };
          });

        res.status(200).json(locks);
        return;
      } else if (method === 'POST') {
        const { type, date, startTime, endTime } = req.body as LockData;

        if (!type || !date || (type === 'time' && (!startTime || !endTime))) {
          res.status(400).json({ error: 'Dados inválidos para bloqueio' });
          return;
        }

        const rowValues = [type, date, startTime || '', endTime || '', 'SIM'];
        const range = 'LOCKED_DATES!A:E';

        const appendResponse = await sheets.spreadsheets.values.append({
          auth: authClient,
          spreadsheetId: GOOGLE_SHEETS_SPREADSHEET_ID,
          range,
          valueInputOption: 'USER_ENTERED',
          insertDataOption: 'INSERT_ROWS',
          requestBody: { values: [rowValues] },
        });

        if (appendResponse.status !== 200 && appendResponse.status !== 201) {
          throw new Error('Failed to append to Google Sheets');
        }

        res.status(200).json({ message: 'Bloqueio adicionado com sucesso' });
        return;
      } else if (method === 'DELETE') {
        const { type, date, startTime, endTime } = req.body as LockData;

        const range = 'LOCKED_DATES!A2:E';
        const getResponse = await sheets.spreadsheets.values.get({
          auth: authClient,
          spreadsheetId: GOOGLE_SHEETS_SPREADSHEET_ID,
          range,
        });

        const rows = getResponse.data.values || [];
        let rowIndex = -1;

        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          if (
            row[4] === 'SIM' &&
            row[0] === type &&
            row[1] === date &&
            (type === 'day' || (row[2] === startTime && row[3] === endTime))
          ) {
            rowIndex = i + 2;
            break;
          }
        }

        if (rowIndex === -1) {
          res.status(404).json({ error: 'Bloqueio não encontrado' });
          return;
        }

        const updateRange = `LOCKED_DATES!E${rowIndex}`;
        const updateResponse = await sheets.spreadsheets.values.update({
          auth: authClient,
          spreadsheetId: GOOGLE_SHEETS_SPREADSHEET_ID,
          range: updateRange,
          valueInputOption: 'USER_ENTERED',
          requestBody: {
            values: [['NÃO']],
          },
        });

        if (updateResponse.status !== 200) {
          throw new Error('Failed to update lock status in Google Sheets');
        }

        res.status(200).json({ message: 'Bloqueio removido com sucesso' });
        return;
      } else {
        res.setHeader('Allow', ['GET', 'POST', 'DELETE']);
        res.status(405).end(`Method ${method} Not Allowed`);
        return;
      }
    }

    if (method === 'GET') {
      let range = '';
      const tabStr = tab as string;
      const formatStr = format as string | undefined;
      const eventsStr = events as string | undefined;

      if (tabStr === 'LISTA_DE_ESPERA') {
        range = 'LISTA DE ESPERA!A3:G';
      } else if (tabStr === 'SOLICITACAO_QRCODE') {
        range = 'SOLICITAÇÃO QRCODE!A3:M';
      } else if (tabStr === 'VINCULOS') {
        range = 'VINCULOS!A2:H';
      } else {
        range = 'ENCAMINHAMENTO QRCODE!A:Z';
      }

      const response = await sheets.spreadsheets.values.get({
        auth: authClient,
        spreadsheetId: GOOGLE_SHEETS_SPREADSHEET_ID,
        range,
      });

      let rows = response.data.values || [];

      if (tabStr === 'SOLICITACAO_QRCODE') {
        rows = rows.filter((row) => row[12] !== 'SIM');
      }

      if (tabStr === 'VINCULOS' || tabStr === 'SOLICITACAO_QRCODE') {
        const shouldReturnEvents = formatStr === 'events' || eventsStr === 'true';

        if (shouldReturnEvents) {
          if (tabStr === 'VINCULOS') {
            const eventos: EventData[] = rows
              .map((row: string[], index: number) => {
                const nomeDoAluno = row[0]?.trim();
                const nomeDoPaciente = row[1]?.trim();
                const dataSolicitada = row[2]?.trim();
                const periodo = row[3]?.trim();
                const disciplina = row[4]?.trim();
                const horarioSolicitado = row[5]?.trim();
                const presenca = row[6]?.trim();
                const check = row[7]?.trim();

                if (!nomeDoAluno || !nomeDoPaciente || !dataSolicitada || !horarioSolicitado || !disciplina) {
                  return null;
                }

                const [dia, mes, ano] = dataSolicitada.split('/');
                if (!dia || !mes || !ano) {
                  return null;
                }
                const dataISO = `${ano}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;

                const inicio = new Date(`${dataISO}T${horarioSolicitado}:00`);

                if (isNaN(inicio.getTime())) {
                  return null;
                }

                const fim = new Date(inicio.getTime() + 2 * 60 * 60 * 1000);

                const titulo = `${nomeDoAluno} - ${disciplina}`;

                const descricaoCompleta = `Paciente: ${nomeDoPaciente}\nPeríodo: ${periodo}`;

                const id = `${nomeDoAluno}-${dataISO}-${horarioSolicitado}`;

                let presenceStatus: 'present' | 'absent' | 'FJ' | 'Não Validado' = 'Não Validado';
                if (presenca.toLowerCase() === 'presente') {
                  presenceStatus = 'present';
                } else if (presenca.toLowerCase() === 'faltou') {
                  presenceStatus = 'absent';
                } else if (presenca.toUpperCase() === 'FJ') {
                  presenceStatus = 'FJ';
                }

                return {
                  id: id || 'evento-sem-id',
                  title: titulo || 'Evento Sem Título',
                  start: inicio.toISOString(),
                  end: fim.toISOString(),
                  description: descricaoCompleta,
                  category: disciplina,
                  presenceStatus: presenceStatus,
                  dataSolicitada: dataSolicitada,
                  periodo: periodo,
                  horarioSolicitado: horarioSolicitado,
                  alunoNome: nomeDoAluno,
                  pacienteNome: nomeDoPaciente,
                  check: check || '',
                };
              })
              .filter((event) => event !== null) as EventData[];

            res.status(200).json(eventos);
            return;
          } else if (tabStr === 'SOLICITACAO_QRCODE') {
            const solicitacoes: Solicitation[] = rows
              .map((row: string[], index: number) => ({
                id: row[0] || '',
                alunoNome: row[4] || '',
                periodo: row[3] || '',
                disciplina: row[7] || '',
                dataSolicitada: row[8] || '',
                horarioSolicitado: row[9] || '',
                observacoes: row[10] || '',
              }))
              .filter((sol) => sol.id && sol.alunoNome && sol.disciplina);

            res.status(200).json(solicitacoes);
            return;
          }
        } else {
          res.status(200).json(rows);
          return;
        }
      }

      res.status(200).json(rows);
    } else if (method === 'POST') {
      const { tab, data } = req.body;

      if (tab === 'VINCULOS') {
        if (data && typeof data === 'object' && Object.keys(data).length > 0) {
          const formattedData = {
            ...data,
            presenceStatus: data.presenceStatus || 'Não Validado',
          };

          let dataSolicitadaFormatada = '';
          if (formattedData.dataSolicitada) {
            const [ano, mes, dia] = formattedData.dataSolicitada.split('-');
            dataSolicitadaFormatada = `${dia}/${mes}/${ano}`;
          }

          const rowValues = [
            formattedData.alunoNome || '',
            formattedData.pacienteNome || '',
            dataSolicitadaFormatada || '',
            formattedData.periodo || '',
            formattedData.disciplina || '',
            formattedData.horarioSolicitado || '',
            formattedData.presenceStatus || 'Não Validado',
            formattedData.check || '',
          ];

          const range = 'VINCULOS!A:H';

          const appendResponse = await sheets.spreadsheets.values.append({
            auth: authClient,
            spreadsheetId: GOOGLE_SHEETS_SPREADSHEET_ID,
            range,
            valueInputOption: 'USER_ENTERED',
            insertDataOption: 'INSERT_ROWS',
            requestBody: { values: [rowValues] },
          });

          if (appendResponse.status !== 200 && appendResponse.status !== 201) {
            throw new Error('Failed to append to Google Sheets');
          }

          res.status(200).json({ message: 'Vínculo criado com sucesso' });
          return;
        } else {
          res.status(400).json({ error: 'Dados inválidos ou incompletos na requisição' });
          return;
        }
      } else {
        res.status(400).json({ error: 'Aba não suportada para operação POST' });
        return;
      }
    } else if (method === 'PUT') {
      const { tab, id, rowIndex, ...fieldsToUpdate } = req.body;

      if (tab !== 'VINCULOS' && tab !== 'SOLICITACAO_QRCODE') {
        res.status(400).json({ error: 'PUT method is only supported for VINCULOS and SOLICITACAO_QRCODE tabs' });
        return;
      }

      if (!id && !rowIndex) {
        res.status(400).json({ error: 'Missing id or rowIndex in request body' });
        return;
      }

      const FIELD_TO_COLUMN_MAP = tab === 'VINCULOS' ? VINCULOS_FIELD_TO_COLUMN : SOLICITACAO_FIELD_TO_COLUMN;

      const validFields = Object.keys(fieldsToUpdate).filter(
        (field) => FIELD_TO_COLUMN_MAP[field as keyof typeof FIELD_TO_COLUMN_MAP]
      );

      if (validFields.length === 0) {
        res.status(400).json({ error: 'Nenhum campo válido para atualizar' });
        return;
      }

      let targetRowIndex = rowIndex;

      if (!targetRowIndex) {
        const rangeStartRow = tab === 'VINCULOS' ? 'A2' : 'A2';
        const rangeEndColumn = tab === 'VINCULOS' ? 'H' : 'M';

        const getResponse = await sheets.spreadsheets.values.get({
          auth: authClient,
          spreadsheetId: GOOGLE_SHEETS_SPREADSHEET_ID,
          range: `${tab === 'VINCULOS' ? 'VINCULOS' : 'SOLICITAÇÃO QRCODE'}!${rangeStartRow}:${rangeEndColumn}`,
        });

        const rows = getResponse.data.values || [];
        let foundRowIndex = -1;

        for (let i = 0; i < rows.length; i++) {
          if (tab === 'VINCULOS') {
            const nomeDoAluno = rows[i][0]?.trim();
            const dataSolicitada = rows[i][2]?.trim();
            const horarioSolicitado = rows[i][5]?.trim();

            if (!nomeDoAluno || !dataSolicitada || !horarioSolicitado) {
              continue;
            }

            const [dia, mes, ano] = dataSolicitada.split('/');
            if (!dia || !mes || !ano) {
              continue;
            }
            const dataISO = `${ano}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
            const eventId = `${nomeDoAluno}-${dataISO}-${horarioSolicitado}`;

            if (eventId === id) {
              foundRowIndex = i + 3; // Linha inicial é 3
              break;
            }
          } else if (tab === 'SOLICITACAO_QRCODE') {
            const solicitacaoId = rows[i][0]?.trim();

            if (solicitacaoId === id) {
              foundRowIndex = i + 3; // Linha inicial é 3
              break;
            }
          }
        }

        if (foundRowIndex === -1) {
          res.status(404).json({ error: 'Evento não encontrado' });
          return;
        }

        targetRowIndex = foundRowIndex;
      }

      let adjustedRowIndex = targetRowIndex;

      // Ajuste do índice dependendo da aba
      if (tab === 'VINCULOS') {
        adjustedRowIndex = targetRowIndex - 1;
      } else if (tab === 'SOLICITACAO_QRCODE') {
        adjustedRowIndex = targetRowIndex;
      }

      const requests = validFields.map((field) => {
        const column = FIELD_TO_COLUMN_MAP[field as keyof typeof FIELD_TO_COLUMN_MAP];
        let value = fieldsToUpdate[field as keyof typeof fieldsToUpdate];

        if (field === 'dataSolicitada') {
          if (tab === 'VINCULOS') {
            const dateParts = value.split('-');
            if (dateParts.length === 3) {
              value = `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`;
            }
          }
        } else if (field === 'presenceStatus') {
          if (value === 'present') {
            value = 'Presente';
          } else if (value === 'absent') {
            value = 'Faltou';
          } else if (value === 'FJ') {
            value = 'FJ';
          } else {
            value = 'SIM';
          }
        }

        return {
          range: `${tab === 'VINCULOS' ? 'VINCULOS' : 'SOLICITAÇÃO QRCODE'}!${column}${adjustedRowIndex}`,
          values: [[value]],
        };
      });

      const batchUpdateResponse = await sheets.spreadsheets.values.batchUpdate({
        auth: authClient,
        spreadsheetId: GOOGLE_SHEETS_SPREADSHEET_ID,
        requestBody: {
          valueInputOption: 'USER_ENTERED',
          data: requests,
        },
      });

      if (batchUpdateResponse.status !== 200) {
        throw new Error('Failed to update Google Sheets');
      }

      res.status(200).json({ message: 'Evento atualizado com sucesso' });
    } else if (method === 'DELETE') {
      const { tab, id } = req.body;

      if (tab !== 'VINCULOS') {
        res.status(400).json({ error: 'DELETE method is only supported for VINCULOS tab' });
        return;
      }

      if (!id) {
        res.status(400).json({ error: 'Missing id in request body' });
        return;
      }

      const spreadsheet = await sheets.spreadsheets.get({
        auth: authClient,
        spreadsheetId: GOOGLE_SHEETS_SPREADSHEET_ID,
      });

      const sheet = spreadsheet.data.sheets?.find((s) => s.properties?.title === 'VINCULOS');

      if (!sheet || sheet.properties?.sheetId === undefined) {
        res.status(500).json({ error: 'Sheet VINCULOS not found' });
        return;
      }

      const sheetId = sheet.properties.sheetId;

      const getResponse = await sheets.spreadsheets.values.get({
        auth: authClient,
        spreadsheetId: GOOGLE_SHEETS_SPREADSHEET_ID,
        range: `VINCULOS!A2:H`,
      });

      const rows = getResponse.data.values || [];
      let rowIndex = -1;

      for (let i = 0; i < rows.length; i++) {
        const nomeDoAluno = rows[i][0]?.trim();
        const dataSolicitada = rows[i][2]?.trim();
        const horarioSolicitado = rows[i][5]?.trim();

        if (!nomeDoAluno || !dataSolicitada || !horarioSolicitado) {
          continue;
        }

        const [dia, mes, ano] = dataSolicitada.split('/');
        if (!dia || !mes || !ano) {
          continue;
        }
        const dataISO = `${ano}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
        const eventId = `${nomeDoAluno}-${dataISO}-${horarioSolicitado}`;

        if (eventId === id) {
          rowIndex = i + 3; // Linha inicial é 3
          break;
        }
      }

      if (rowIndex === -1) {
        res.status(404).json({ error: 'Evento não encontrado' });
        return;
      }

      const requestBody = {
        requests: [
          {
            deleteDimension: {
              range: {
                sheetId: sheetId,
                dimension: 'ROWS',
                startIndex: rowIndex - 1, // Zero-based index
                endIndex: rowIndex, // Exclusive
              },
            },
          },
        ],
      };

      const batchUpdateResponse = await sheets.spreadsheets.batchUpdate({
        auth: authClient,
        spreadsheetId: GOOGLE_SHEETS_SPREADSHEET_ID,
        requestBody,
      });

      if (batchUpdateResponse.status !== 200) {
        throw new Error('Failed to delete row from Google Sheets');
      }

      res.status(200).json({ message: 'Evento excluído com sucesso' });
    } else {
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      res.status(405).end(`Method ${method} Not Allowed`);
    }
  } catch (error: any) {
    console.error('Unexpected error in API handler:', error);
    res.status(500).json({ error: 'Erro inesperado' });
  }
}
