import { useCallback, useEffect, useRef, useState } from 'react';
import * as DocumentPicker from 'expo-document-picker';

import audioService from '@services/audioService';
import inferenciaService, { InferenciaResult } from '@services/inferenciaService';
import mfccService from '@services/mfccService';
import normalizacaoService from '@services/normalizacaoService';
import wavConverter from '@services/wavConverter';

export interface DeteccaoState {
  isMonitoring: boolean;
  isProcessing: boolean;
  isLoading: boolean;
  resultado: InferenciaResult | null;
  error: string | null;
  status: 'idle' | 'recording' | 'processing' | 'alert';
  duracao: number;
  hasRecording: boolean;
  recordingDuration: number;
}

const DURACAO_MINIMA = 4;
const DURACAO_ALVO = 5;
const DURACAO_MAXIMA = 6.5;

export const useDeteccaoChoro = () => {
  const [state, setState] = useState<DeteccaoState>({
    isMonitoring: false, isProcessing: false, isLoading: false, resultado: null,
    error: null, status: 'idle', duracao: 0, hasRecording: false, recordingDuration: 0,
  });
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioUriRef = useRef<string | null>(null);
  const isStoppingRef = useRef(false);

  const processarAudio = async (uri: string): Promise<InferenciaResult> => {
    const wavUri = await wavConverter.convertToWav(uri);
    const audioData = await wavConverter.extractAudioData(wavUri);
    return inferenciaService.executarInferencia(mfccService.extractFeatures(audioData).combined);
  };

  const classificarAudio = useCallback(async (uri: string) => {
    try {
      setState((previous) => ({ ...previous, isProcessing: true, status: 'processing', resultado: null, error: null }));
      const resultado = await processarAudio(uri);
      setState((previous) => ({ ...previous, isProcessing: false, resultado, status: 'alert' }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro desconhecido';
      setState((previous) => ({ ...previous, isProcessing: false, status: 'idle', error: `Erro ao classificar: ${message}` }));
    }
  }, []);

  useEffect(() => {
    const initialize = async () => {
      try {
        setState((previous) => ({ ...previous, isLoading: true }));
        // These steps are independent. Loading them together shortens the time
        // before the first recording can be classified.
        await Promise.all([
          audioService.initialize(),
          normalizacaoService.carregarNormalizador(),
          inferenciaService.carregarModelo(),
        ]);
        setState((previous) => ({ ...previous, isLoading: false }));
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Erro desconhecido';
        setState((previous) => ({ ...previous, isLoading: false, error: `Erro ao iniciar: ${message}` }));
      }
    };
    void initialize();
    return () => { void audioService.cleanup(); };
  }, []);

  const stopMonitoring = useCallback(async () => {
    if (isStoppingRef.current || !audioService.isCurrentlyRecording()) return;
    try {
      isStoppingRef.current = true;
      if (timerRef.current) clearInterval(timerRef.current);
      setState((previous) => ({ ...previous, isMonitoring: false, status: 'idle' }));
      const recording = await audioService.stopRecording();
      if (recording.duration < DURACAO_MINIMA || recording.duration > DURACAO_MAXIMA) {
        throw new Error(`A gravacao deve ter entre ${DURACAO_MINIMA} e ${DURACAO_MAXIMA} segundos.`);
      }
      audioUriRef.current = recording.uri;
      setState((previous) => ({ ...previous, hasRecording: true, recordingDuration: recording.duration, duracao: recording.duration, error: null }));
      await classificarAudio(recording.uri);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro desconhecido';
      setState((previous) => ({ ...previous, isMonitoring: false, status: 'idle', error: `Erro na gravacao: ${message}` }));
    } finally { isStoppingRef.current = false; }
  }, [classificarAudio]);

  useEffect(() => {
    if (!state.isMonitoring) return;
    timerRef.current = setInterval(() => {
      const duracao = audioService.getRecordingDuration();
      setState((previous) => ({ ...previous, duracao }));
      if (duracao >= DURACAO_ALVO && !isStoppingRef.current) void stopMonitoring();
    }, 100);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [state.isMonitoring, stopMonitoring]);

  const startMonitoring = useCallback(async () => {
    try {
      setState((previous) => ({ ...previous, isMonitoring: true, status: 'recording', duracao: 0, hasRecording: false, recordingDuration: 0, resultado: null, error: null }));
      audioUriRef.current = await audioService.startRecording();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro desconhecido';
      setState((previous) => ({ ...previous, isMonitoring: false, status: 'idle', error: `Erro ao gravar: ${message}` }));
    }
  }, []);

  const classifyRecording = useCallback(async () => {
    if (!audioUriRef.current || state.isMonitoring || state.isProcessing) return;
    await classificarAudio(audioUriRef.current);
  }, [classificarAudio, state.isMonitoring, state.isProcessing]);

  const uploadAudio = useCallback(async () => {
    try {
      const selected = await DocumentPicker.getDocumentAsync({ type: 'audio/*', copyToCacheDirectory: true, multiple: false });
      if (selected.canceled || !selected.assets[0]?.uri) return;
      audioUriRef.current = selected.assets[0].uri;
      setState((previous) => ({ ...previous, hasRecording: true, recordingDuration: 5, duracao: 5, resultado: null, error: null }));
      await classificarAudio(selected.assets[0].uri);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro desconhecido';
      setState((previous) => ({ ...previous, error: `Erro ao selecionar audio: ${message}` }));
    }
  }, [classificarAudio]);

  const reset = useCallback(() => {
    audioUriRef.current = null;
    setState((previous) => ({ ...previous, isMonitoring: false, isProcessing: false, resultado: null, error: null, status: 'idle', duracao: 0, hasRecording: false, recordingDuration: 0 }));
  }, []);

  return { ...state, startMonitoring, stopMonitoring, classifyRecording, uploadAudio, reset };
};
