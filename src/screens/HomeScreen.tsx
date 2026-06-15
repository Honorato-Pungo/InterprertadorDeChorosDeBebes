/**
 * Tela Principal - Detecção de Choro
 * Interface para monitorar e detectar choro infantil
 */

import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Dimensions,
  StatusBar,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useDeteccaoChoro } from '@hooks/useDeteccaoChoro';
import { BotaoMonitoramento } from '@components/BotaoMonitoramento';
import { IndicadorEstado } from '@components/IndicadorEstado';
import { ResultadoDeteccao } from '@components/ResultadoDeteccao';

const { height } = Dimensions.get('window');

export const HomeScreen: React.FC = () => {
  const {
    isMonitoring,
    isProcessing,
    isLoading,
    resultado,
    error,
    status,
    duracao,
    startMonitoring,
    stopMonitoring,
    uploadAudio,
    reset,
  } = useDeteccaoChoro();

  // Log de debug
  useEffect(() => {
    console.log('[HomeScreen] Estado atualizado:', {
      isMonitoring,
      isProcessing,
      resultado: resultado?.classe,
      error,
    });
  }, [isMonitoring, isProcessing, resultado, error]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#0a0a0a"
        translucent={false}
      />

      <LinearGradient
        colors={['#1a1a1a', '#0f0f0f']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.contentContainer}
          scrollEnabled={true}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>
              🎤 Tá Chorando, O Quê?
            </Text>
            <Text style={styles.headerSubtitle}>
              Detector de Choro Infantil em Tempo Real
            </Text>
          </View>

          {/* Loading State */}
          {isLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#51cf66" />
              <Text style={styles.loadingText}>Inicializando serviços...</Text>
            </View>
          )}

          {/* Error Message */}
          {error && !isLoading && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorIcon}>⚠️</Text>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Status Indicator */}
          <IndicadorEstado
            classe={resultado?.classe}
            probabilidade={resultado?.probabilidadeChoro}
            isMonitoring={isMonitoring}
            status={status}
          />

          {/* Recording Duration */}
          {isMonitoring && (
            <View style={styles.durationContainer}>
              <Text style={styles.durationLabel}>Duração da Gravação</Text>
              <Text style={styles.durationValue}>{duracao.toFixed(1)}s</Text>
              <View style={styles.durationBar}>
                <View
                  style={[
                    styles.durationBarFill,
                    { width: `${Math.min((duracao / 6) * 100, 100)}%` },
                  ]}
                />
              </View>
            </View>
          )}

          {/* Control Button */}
          <BotaoMonitoramento
            isMonitoring={isMonitoring}
            isLoading={isProcessing || isLoading}
            onPressStart={startMonitoring}
            onPressStop={stopMonitoring}
            disabled={isLoading}
          />

          <TouchableOpacity
            style={[
              styles.uploadButton,
              (isMonitoring || isProcessing || isLoading) && styles.uploadButtonDisabled,
            ]}
            onPress={uploadAudio}
            disabled={isMonitoring || isProcessing || isLoading}
            activeOpacity={0.75}
          >
            <Text style={styles.uploadButtonText}>Carregar Audio</Text>
          </TouchableOpacity>

          {/* Result Display */}
          {resultado && (
            <>
              <ResultadoDeteccao
                resultado={resultado}
                isVisible={!isMonitoring && !isProcessing}
              />

              {/* Reset Button */}
              <View style={styles.resetButtonContainer}>
                <Text
                  style={styles.resetButton}
                  onPress={reset}
                >
                  🔄 Nova Análise
                </Text>
              </View>
            </>
          )}

          {/* Info Section */}
          <View style={styles.infoSection}>
            <Text style={styles.infoTitle}>ℹ️ Como Usar</Text>
            <View style={styles.infoContent}>
              <InfoItem
                number="1"
                title="Iniciar Monitoramento"
                description="Toque no botão para começar a gravação"
              />
              <InfoItem
                number="2"
                title="Deixar Gravar"
                description="Deixe gravar por 4-6 segundos"
              />
              <InfoItem
                number="3"
                title="Parar Gravação"
                description="Toque novamente para parar"
              />
              <InfoItem
                number="4"
                title="Ver Resultado"
                description="Confira o resultado da análise"
              />
            </View>
          </View>

          {/* Technical Info */}
          {resultado && (
            <View style={styles.technicalSection}>
              <Text style={styles.technicalTitle}>📊 Informações Técnicas</Text>
              <TechnicalInfo
                label="Classe Detectada"
                value={resultado.classe}
              />
              <TechnicalInfo
                label="Probabilidade"
                value={`${resultado.probabilidadeChoro.toFixed(2)}%`}
              />
              <TechnicalInfo
                label="Confiança"
                value={`${(resultado.confianca * 100).toFixed(2)}%`}
              />
              <TechnicalInfo
                label="Timestamp"
                value={new Date(resultado.timestamp).toLocaleTimeString()}
              />
            </View>
          )}

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Processamento 100% local • Sem dados enviados para servidor
            </Text>
            <Text style={styles.versionText}>Versão 1.0.0</Text>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
};

interface InfoItemProps {
  number: string;
  title: string;
  description: string;
}

const InfoItem: React.FC<InfoItemProps> = ({ number, title, description }) => (
  <View style={styles.infoItem}>
    <View style={styles.infoNumber}>
      <Text style={styles.infoNumberText}>{number}</Text>
    </View>
    <View style={styles.infoTextContainer}>
      <Text style={styles.infoItemTitle}>{title}</Text>
      <Text style={styles.infoItemDescription}>{description}</Text>
    </View>
  </View>
);

interface TechnicalInfoProps {
  label: string;
  value: string;
}

const TechnicalInfo: React.FC<TechnicalInfoProps> = ({ label, value }) => (
  <View style={styles.technicalItem}>
    <Text style={styles.technicalLabel}>{label}:</Text>
    <Text style={styles.technicalValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#b0b0b0',
    textAlign: 'center',
  },
  loadingContainer: {
    height: height * 0.3,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 24,
  },
  loadingText: {
    color: '#51cf66',
    marginTop: 16,
    fontSize: 14,
    fontWeight: '500',
  },
  errorContainer: {
    backgroundColor: '#ff6b6b20',
    borderColor: '#ff6b6b',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginVertical: 12,
    alignItems: 'center',
  },
  errorIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 14,
    textAlign: 'center',
  },
  durationContainer: {
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    padding: 16,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: '#2d2d2d',
  },
  durationLabel: {
    fontSize: 12,
    color: '#808080',
    marginBottom: 8,
    fontWeight: '600',
  },
  durationValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#51cf66',
    marginBottom: 12,
  },
  durationBar: {
    height: 8,
    backgroundColor: '#3d3d3d',
    borderRadius: 4,
    overflow: 'hidden',
  },
  durationBarFill: {
    height: '100%',
    backgroundColor: '#51cf66',
    borderRadius: 4,
  },
  resetButtonContainer: {
    marginVertical: 12,
    alignItems: 'center',
  },
  resetButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#51cf66',
    padding: 12,
  },
  uploadButton: {
    backgroundColor: '#151515',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#4dabf7',
    alignItems: 'center',
  },
  uploadButtonDisabled: {
    opacity: 0.55,
  },
  uploadButtonText: {
    color: '#4dabf7',
    fontSize: 15,
    fontWeight: '700',
  },
  infoSection: {
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    padding: 16,
    marginVertical: 20,
    borderWidth: 1,
    borderColor: '#2d2d2d',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 12,
  },
  infoContent: {
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#51cf66',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoNumberText: {
    color: '#0a0a0a',
    fontWeight: '700',
    fontSize: 14,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoItemTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 4,
  },
  infoItemDescription: {
    fontSize: 12,
    color: '#808080',
  },
  technicalSection: {
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    padding: 16,
    marginVertical: 20,
    borderWidth: 1,
    borderColor: '#2d2d2d',
  },
  technicalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 12,
  },
  technicalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#2d2d2d',
  },
  technicalLabel: {
    fontSize: 12,
    color: '#b0b0b0',
    fontWeight: '500',
  },
  technicalValue: {
    fontSize: 12,
    color: '#51cf66',
    fontWeight: '600',
  },
  footer: {
    marginTop: 30,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#2d2d2d',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#808080',
    textAlign: 'center',
    marginBottom: 8,
  },
  versionText: {
    fontSize: 11,
    color: '#505050',
  },
});
