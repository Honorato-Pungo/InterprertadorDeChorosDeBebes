/**
 * Servico de gerenciamento de audio.
 */

import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';
import { NativeModules } from 'react-native';

export interface AudioRecording {
  uri: string;
  duration: number;
}

type AndroidWavRecorderModule = {
  startRecording: () => Promise<string>;
  stopRecording: () => Promise<AudioRecording>;
  isRecording: () => Promise<boolean>;
};

const AndroidWavRecorder =
  NativeModules.AndroidWavRecorder as AndroidWavRecorderModule | undefined;

export class AudioService {
  private isRecording = false;
  private recordingStartedAt = 0;
  private currentUri = '';

  async initialize(): Promise<void> {
    const permission = await Audio.requestPermissionsAsync();

    if (!permission.granted) {
      throw new Error('Permissao para acessar o microfone negada');
    }

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      interruptionModeIOS: InterruptionModeIOS.DoNotMix,
      playsInSilentModeIOS: true,
      interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
      staysActiveInBackground: false,
    });

    console.log('AudioService: inicializado com sucesso');
  }

  async startRecording(): Promise<string> {
    if (this.isRecording) {
      return this.currentUri;
    }

    if (!AndroidWavRecorder) {
      throw new Error('Gravador WAV nativo Android nao esta disponivel');
    }

    const uri = await AndroidWavRecorder.startRecording();

    this.isRecording = true;
    this.recordingStartedAt = Date.now();
    this.currentUri = uri;

    console.log('AudioService: gravacao WAV PCM iniciada');
    return uri;
  }

  async stopRecording(): Promise<AudioRecording> {
    if (!this.isRecording) {
      throw new Error('Nenhuma gravacao em andamento');
    }

    if (!AndroidWavRecorder) {
      throw new Error('Gravador WAV nativo Android nao esta disponivel');
    }

    const recording = await AndroidWavRecorder.stopRecording();
    this.isRecording = false;
    this.currentUri = '';

    if (!recording.uri) {
      throw new Error('Falha ao obter URI do audio gravado');
    }

    console.log('AudioService: gravacao parada com sucesso');
    console.log(`AudioService: arquivo WAV salvo em: ${recording.uri}`);
    console.log(`AudioService: duracao: ${recording.duration}s`);

    return recording;
  }

  getRecordingDuration(): number {
    if (!this.isRecording || this.recordingStartedAt === 0) {
      return 0;
    }

    return (Date.now() - this.recordingStartedAt) / 1000;
  }

  isCurrentlyRecording(): boolean {
    return this.isRecording;
  }

  async cleanup(): Promise<void> {
    try {
      if (AndroidWavRecorder && this.isRecording) {
        await AndroidWavRecorder.stopRecording();
      }
    } catch (error) {
      console.error('AudioService: erro ao limpar recursos:', error);
    } finally {
      this.isRecording = false;
      this.recordingStartedAt = 0;
      this.currentUri = '';
    }
  }
}

export default new AudioService();
