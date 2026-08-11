import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Image, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { ResultadoDeteccao } from '@components/ResultadoDeteccao';
import { useDeteccaoChoro } from '@hooks/useDeteccaoChoro';
import type { InferenciaResult } from '@services/inferenciaService';

export const HomeScreen: React.FC<{ onClassification: (resultado: InferenciaResult) => void }> = ({ onClassification }) => {
  const { isMonitoring, isProcessing, isLoading, resultado, error, duracao, hasRecording, startMonitoring, stopMonitoring, uploadAudio, reset } = useDeteccaoChoro();
  const savedTimestamp = useRef<number | null>(null);
  useEffect(() => { if (resultado && savedTimestamp.current !== resultado.timestamp) { savedTimestamp.current = resultado.timestamp; onClassification(resultado); } }, [onClassification, resultado]);

  const disabled = isLoading || isProcessing;
  const recordLabel = isMonitoring ? 'Toque para terminar a gravação' : isProcessing ? 'A classificar o choro...' : hasRecording ? 'Áudio guardado' : 'Toque para gravar';
  const handleRecord = () => { if (isMonitoring) { void stopMonitoring(); } else if (!disabled) { void startMonitoring(); } };

  return <SafeAreaView style={styles.safeArea}>
    <StatusBar barStyle="dark-content" backgroundColor="#FFFDF1" />
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.brand}>SICCI</Text>
      <Text style={styles.subtitle}>Classificação Inteligente de Choro Infantil</Text>

      <View style={styles.centerArea}>
        <Image style={styles.logo} source={require('../../assets/final_logo.png')} />
        <View style={styles.dots}><View style={styles.dot} /><View style={styles.dot} /><View style={styles.dotSmall} /></View>
        <TouchableOpacity style={[styles.recordOuter, isMonitoring && styles.recordOuterActive]} onPress={handleRecord} disabled={disabled} activeOpacity={0.82} accessibilityLabel={recordLabel}>
          <View style={[styles.recordButton, isMonitoring && styles.recordButtonActive, isProcessing && styles.recordButtonDisabled]}>
            {isProcessing || isLoading ? <ActivityIndicator size="large" color="#FFFFFF" /> : <Text style={styles.mic}>🎙</Text>}
          </View>
        </TouchableOpacity>
        <Text style={styles.recordLabel}>{recordLabel}</Text>
        {isMonitoring && <><Text style={styles.timer}>{duracao.toFixed(1)} s</Text><Text style={styles.help}>Grave entre 4 e 6 segundos para uma análise mais fiável.</Text></>}
        {isProcessing && <Text style={styles.help}>O modelo está a analisar o áudio no dispositivo.</Text>}
        {!isMonitoring && !isProcessing && !hasRecording }
      </View>

      {!isMonitoring && !hasRecording && !isLoading && <TouchableOpacity style={styles.audioLink} onPress={() => void uploadAudio()}><Text style={styles.audioLinkText}>Selecionar um áudio do dispositivo</Text></TouchableOpacity>}
      {error && <View style={styles.error}><Text style={styles.errorTitle}>Não foi possível concluir a análise</Text><Text style={styles.errorText}>{error}</Text></View>}
      {resultado && <View style={styles.resultArea}><Text style={styles.resultTitle}>Resultado da análise</Text><ResultadoDeteccao resultado={resultado} /><TouchableOpacity style={styles.reset} onPress={reset}><Text style={styles.resetText}>Fazer nova gravação</Text></TouchableOpacity></View>}
      
    </ScrollView>
  </SafeAreaView>;
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8FBFF' }, content: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 24, paddingTop: 35, paddingBottom: 28 }, brand: { color: '#344353', fontSize: 34, fontWeight: '800', letterSpacing: 0.2 }, subtitle: { color: '#7B8D9E', fontSize: 12, marginTop: 5, textAlign: 'center' }, centerArea: { alignItems: 'center', width: '100%', marginTop: 55 }, logo: { width: 120, height: 120, resizeMode: 'contain' }, dots: { height: 52, alignItems: 'center', justifyContent: 'center', gap: 5 }, dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#2F80ED' }, dotSmall: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#2F80ED' }, recordOuter: { width: 190, height: 190, borderRadius: 95, backgroundColor: '#D7EAFF', alignItems: 'center', justifyContent: 'center', shadowColor: '#3B82D0', shadowOpacity: 0.18, shadowRadius: 14, elevation: 3 }, recordOuterActive: { backgroundColor: '#C5E1FC' }, recordButton: { width: 145, height: 145, borderRadius: 73, backgroundColor: '#2F80ED', alignItems: 'center', justifyContent: 'center', borderWidth: 5, borderColor: '#78AEEA' }, recordButtonActive: { backgroundColor: '#1E62B7', borderColor: '#66A1E4' }, recordButtonDisabled: { backgroundColor: '#7899BC', borderColor: '#B4D1EE' }, mic: { fontSize: 68, lineHeight: 77 }, recordLabel: { color: '#3D4C5A', fontSize: 17, marginTop: 24, fontWeight: '600' }, timer: { color: '#2F80ED', fontWeight: '800', fontSize: 22, marginTop: 10 }, help: { color: '#8295A8', fontSize: 13, textAlign: 'center', lineHeight: 19, marginTop: 10, maxWidth: 280 }, audioLink: { marginTop: 26, paddingVertical: 10 }, audioLinkText: { color: '#2474D1', fontWeight: '700', fontSize: 13, textDecorationLine: 'underline' }, error: { width: '100%', backgroundColor: '#FFF0F3', borderWidth: 1, borderColor: '#F4C5D3', borderRadius: 15, padding: 15, marginTop: 20 }, errorTitle: { color: '#AD4265', fontWeight: '800', fontSize: 13, marginBottom: 4 }, errorText: { color: '#956172', fontSize: 12, lineHeight: 17 }, resultArea: { width: '100%', marginTop: 28 }, resultTitle: { color: '#344353', fontWeight: '800', fontSize: 18, marginBottom: 10 }, reset: { alignItems: 'center', paddingVertical: 14 }, resetText: { color: '#2474D1', fontWeight: '800', fontSize: 14 }, privacy: { color: '#8295A8', fontSize: 11, textAlign: 'center', lineHeight: 16, marginTop: 24, marginBottom: 8 },
});
