import * as FileSystem from 'expo-file-system';

import type { ClasseChoro } from './inferenciaService';

export interface HistoricoPersistido {
  classe: ClasseChoro;
  probabilidade: number;
  timestamp: number;
}

const HISTORICO_PATH = `${FileSystem.documentDirectory}historico_choros.json`;

const isHistoricoItem = (value: unknown): value is HistoricoPersistido => {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<HistoricoPersistido>;
  return typeof item.classe === 'string' && typeof item.probabilidade === 'number' && typeof item.timestamp === 'number';
};

export const historicoService = {
  async carregar(): Promise<HistoricoPersistido[]> {
    try {
      const file = await FileSystem.getInfoAsync(HISTORICO_PATH);
      if (!file.exists) return [];
      const content = await FileSystem.readAsStringAsync(HISTORICO_PATH);
      const data: unknown = JSON.parse(content);
      return Array.isArray(data) ? data.filter(isHistoricoItem) : [];
    } catch (error) {
      console.warn('Não foi possível carregar o histórico:', error);
      return [];
    }
  },

  async guardar(items: HistoricoPersistido[]): Promise<void> {
    await FileSystem.writeAsStringAsync(HISTORICO_PATH, JSON.stringify(items));
  },

  async limpar(): Promise<void> {
    const file = await FileSystem.getInfoAsync(HISTORICO_PATH);
    if (file.exists) await FileSystem.deleteAsync(HISTORICO_PATH, { idempotent: true });
  },
};
