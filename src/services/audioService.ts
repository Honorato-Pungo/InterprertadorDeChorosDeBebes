/**
 * Servico de gerenciamento de audio.
 */

import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';

export interface AudioRecording {
  uri: string;
  duration: number;
}

export class AudioService {
  private recorder: Audio.Recording | null = null;
  private sound: Audio.Sound | null = null;
  private isRecording = false;
  private recordingStartedAt = 0;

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
      return this.recorder?.getURI() ?? '';
    }

    this.recorder = new Audio.Recording();
    await this.recorder.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
    await this.recorder.startAsync();

    this.isRecording = true;
    this.recordingStartedAt = Date.now();

    console.log('AudioService: gravacao iniciada');
    return this.recorder.getURI() ?? '';
  }

  async stopRecording(): Promise<AudioRecording> {
    if (!this.isRecording || !this.recorder) {
      throw new Error('Nenhuma gravacao em andamento');
    }

    const duration = this.getRecordingDuration();
    await this.recorder.stopAndUnloadAsync();
    this.isRecording = false;

    const uri = this.recorder.getURI();
    this.recorder = null;

    if (!uri) {
      throw new Error('Falha ao obter URI do audio gravado');
    }

    console.log('AudioService: gravacao parada com sucesso');
    console.log(`AudioService: arquivo salvo em: ${uri}`);
    console.log(`AudioService: duracao: ${duration}s`);

    return {
      uri,
      duration,
    };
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
      if (this.recorder && this.isRecording) {
        await this.recorder.stopAndUnloadAsync();
      }

      if (this.sound) {
        await this.sound.unloadAsync();
      }
    } catch (error) {
      console.error('AudioService: erro ao limpar recursos:', error);
    } finally {
      this.recorder = null;
      this.sound = null;
      this.isRecording = false;
      this.recordingStartedAt = 0;
    }
  }
}

export default new AudioService();
