/**
 * Hook: Detecção de Choro
 * Orquestra todo o pipeline de captura, processamento e inferência
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import * as DocumentPicker from 'expo-document-picker';
import audioService from '@services/audioService';
import wavConverter from '@services/wavConverter';
import mfccService from '@services/mfccService';
import normalizacaoService from '@services/normalizacaoService';
import inferenciaService, { InferenciaResult } from '@services/inferenciaService';

export interface DeteccaoState {
  isMonitoring: boolean;
  isProcessing: boolean;
  isLoading: boolean;
  resultado: InferenciaResult | null;
  error: string | null;
  status: 'idle' | 'recording' | 'processing' | 'alert';
  duracao: number;
}

const DURACAO_MINIMA = 4.0; // segundos (modelo foi treinado com ~5s)
const DURACAO_ALVO = 5.0; // segundos
const DURACAO_MAXIMA_PROCESSAVEL = 6.5; // segundos

export const useDeteccaoChoro = () => {
  const [state, setState] = useState<DeteccaoState>({
    isMonitoring: false,
    isProcessing: false,
    isLoading: false,
    resultado: null,
    error: null,
    status: 'idle',
    duracao: 0,
  });

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioUriRef = useRef<string | null>(null);
  const isStoppingRef = useRef(false);

  /**
   * Inicializar serviços na primeira renderização
   */
  useEffect(() => {
    initializeServices();
    return () => {
      cleanup();
    };
  }, []);

  /**
   * Atualizar duração durante gravação
   */
  useEffect(() => {
    if (!state.isMonitoring) {
      return;
    }

    timerRef.current = setInterval(() => {
      const duration = audioService.getRecordingDuration();
      setState((prev) => ({ ...prev, duracao: duration }));

      // Auto-parar se atingir duração máxima
      if (duration >= DURACAO_ALVO && !isStoppingRef.current) {
        stopMonitoring();
      }
    }, 100);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [state.isMonitoring]);

  /**
   * Inicializar serviços
   */
  const initializeServices = async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      // Inicializar áudio
      await audioService.initialize();
      console.log('Hook: AudioService inicializado');

      // Carregar normalizador
      await normalizacaoService.carregarNormalizador();
      console.log('Hook: Normalizador carregado');

      // Carregar modelo TensorFlow
      await inferenciaService.carregarModelo();
      console.log('Hook: Modelo TensorFlow carregado');

      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: null,
      }));
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Hook: Erro ao inicializar serviços:', errorMsg);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: `Erro ao inicializar: ${errorMsg}`,
      }));
    }
  };

  /**
   * Iniciar monitoramento
   */
  const startMonitoring = useCallback(async () => {
    try {
      if (isStoppingRef.current || audioService.isCurrentlyRecording()) {
        return;
      }

      setState((prev) => ({
        ...prev,
        isMonitoring: true,
        isProcessing: false,
        status: 'recording',
        duracao: 0,
        error: null,
      }));

      // Iniciar gravação
      const uri = await audioService.startRecording();
      audioUriRef.current = uri;
      console.log('Hook: Gravação iniciada');
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Hook: Erro ao iniciar monitoramento:', errorMsg);
      setState((prev) => ({
        ...prev,
        isMonitoring: false,
        isProcessing: false,
        status: 'idle',
        error: `Erro ao iniciar: ${errorMsg}`,
      }));
    }
  }, []);

  /**
   * Parar monitoramento
   */
  const stopMonitoring = useCallback(async () => {
    try {
      if (isStoppingRef.current || !audioService.isCurrentlyRecording()) {
        return;
      }

      // Parar gravação
      isStoppingRef.current = true;

      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      setState((prev) => ({
        ...prev,
        isMonitoring: false,
        isProcessing: true,
        status: 'processing',
      }));

      const recording = await audioService.stopRecording();
      audioUriRef.current = recording.uri;

      console.log('Hook: Gravação parada, processando áudio...');

      // Validar duração
      if (recording.duration < DURACAO_MINIMA) {
        throw new Error(
          `Áudio muito curto (${recording.duration.toFixed(1)}s). Mínimo: ${DURACAO_MINIMA}s`
        );
      }

      if (recording.duration > DURACAO_MAXIMA_PROCESSAVEL) {
        throw new Error(
          `Áudio muito longo (${recording.duration.toFixed(1)}s). Máximo: ${DURACAO_MAXIMA_PROCESSAVEL}s`
        );
      }

      // Processar áudio
      const resultado = await processarAudio(recording.uri);

      setState((prev) => ({
        ...prev,
        isProcessing: false,
        resultado,
        status: resultado.classe === 'Choro' ? 'alert' : 'idle',
        error: null,
      }));

      console.log('Hook: Processamento concluído');
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Hook: Erro ao parar monitoramento:', errorMsg);
      setState((prev) => ({
        ...prev,
        isMonitoring: false,
        isProcessing: false,
        status: 'idle',
        error: `Erro ao processar: ${errorMsg}`,
      }));
    } finally {
      isStoppingRef.current = false;
    }
  }, []);

  /**
   * Processar áudio através do pipeline completo
   */
  const processarAudio = async (audioUri: string): Promise<InferenciaResult> => {
    try {
      // 1. Converter para WAV
      console.log('Hook: Convertendo áudio para WAV...');
      const wavUri = await wavConverter.convertToWav(audioUri);

      // 2. Extrair dados de áudio
      console.log('Hook: Extraindo dados de áudio...');
      const audioData = await wavConverter.extractAudioData(wavUri);

      // 3. Extrair MFCC
      console.log('Hook: Extraindo MFCC...');
      const mfccFeatures = mfccService.extractMFCC(audioData);

      // 4. Normalizar
      console.log('Hook: Normalizando características...');
      const normalized = normalizacaoService.normalizar(mfccFeatures.combined);

      // 5. Executar inferência
      console.log('Hook: Executando inferência...');
      const resultado = await inferenciaService.executarInferencia(normalized);

      return resultado;
    } catch (error) {
      console.error('Hook: Erro ao processar áudio:', error);
      throw error;
    }
  };

  /**
   * Limpar recursos
   */
  const cleanup = useCallback(async () => {
    try {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      await audioService.cleanup();
    } catch (error) {
      console.error('Hook: Erro ao fazer cleanup:', error);
    }
  }, []);

  /**
   * Carregar audio do dispositivo e processar na mesma janela de 5 segundos.
   */
  const uploadAudio = useCallback(async () => {
    try {
      if (state.isMonitoring || state.isProcessing || isStoppingRef.current) {
        return;
      }

      const selected = await DocumentPicker.getDocumentAsync({
        type: 'audio/*',
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (selected.canceled) {
        return;
      }

      const asset = selected.assets[0];
      if (!asset?.uri) {
        throw new Error('Nao foi possivel obter o arquivo selecionado');
      }

      console.log(`Hook: Audio selecionado para upload: ${asset.name ?? asset.uri}`);

      setState((prev) => ({
        ...prev,
        isMonitoring: false,
        isProcessing: true,
        resultado: null,
        error: null,
        status: 'processing',
        duracao: 5,
      }));

      audioUriRef.current = asset.uri;
      const resultado = await processarAudio(asset.uri);

      setState((prev) => ({
        ...prev,
        isProcessing: false,
        resultado,
        status: resultado.classe === 'Choro' ? 'alert' : 'idle',
        error: null,
      }));
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Hook: Erro ao processar upload:', errorMsg);
      setState((prev) => ({
        ...prev,
        isMonitoring: false,
        isProcessing: false,
        status: 'idle',
        error: `Erro ao processar upload: ${errorMsg}`,
      }));
    }
  }, [state.isMonitoring, state.isProcessing]);

  /**
   * Resetar estado
   */
  const reset = useCallback(() => {
    isStoppingRef.current = false;
    setState({
      isMonitoring: false,
      isProcessing: false,
      isLoading: false,
      resultado: null,
      error: null,
      status: 'idle',
      duracao: 0,
    });
  }, []);

  /**
   * Toggle monitoramento
   */
  const toggleMonitoring = useCallback(async () => {
    if (audioService.isCurrentlyRecording()) {
      await stopMonitoring();
    } else {
      await startMonitoring();
    }
  }, [startMonitoring, stopMonitoring]);

  return {
    ...state,
    startMonitoring,
    stopMonitoring,
    toggleMonitoring,
    uploadAudio,
    reset,
    cleanup,
  };
};
