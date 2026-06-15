/**
 * Componente Indicador de Estado
 * Exibe o status atual do monitoramento e indicador visual
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export interface IndicadorEstadoProps {
  classe?: 'Choro' | 'Nao_Choro';
  probabilidade?: number;
  isMonitoring?: boolean;
  status?: 'idle' | 'recording' | 'processing' | 'alert';
}

export const IndicadorEstado: React.FC<IndicadorEstadoProps> = ({
  classe,
  probabilidade = 0,
  isMonitoring = false,
  status = 'idle',
}) => {
  const [pulseAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    if (classe === 'Choro' && isMonitoring) {
      // Animar pulso quando detectar choro
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [classe, isMonitoring, pulseAnim]);

  const getStatusColor = (): string => {
    switch (status) {
      case 'recording':
        return '#ff6b6b';
      case 'processing':
        return '#ffd93d';
      case 'alert':
        return '#ff6b6b';
      default:
        return '#51cf66';
    }
  };

  const getStatusText = (): string => {
    switch (status) {
      case 'recording':
        return 'Gravando áudio...';
      case 'processing':
        return 'Processando áudio...';
      case 'alert':
        return '⚠️  CHORO DETECTADO';
      default:
        return '✓ Sistema pronto';
    }
  };

  const indicatorColor = getStatusColor();
  const backgroundColor =
    classe === 'Choro' && isMonitoring ? '#2d3142' : '#1e1e1e';

  return (
    <View style={[styles.container, { backgroundColor }]}>
      {/* Indicador Superior */}
      <View style={styles.indicatorContainer}>
        <Animated.View
          style={[
            styles.indicatorDot,
            { backgroundColor: indicatorColor, transform: [{ scale: pulseAnim }] },
          ]}
        />
        <Text style={[styles.statusText, { color: indicatorColor }]}>
          {getStatusText()}
        </Text>
      </View>

      {/* Seção de Resultado */}
      {classe && (
        <View style={styles.resultContainer}>
          {classe === 'Choro' ? (
            <LinearGradient
              colors={['#ff6b6b40', '#ff6b6b20']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.resultGradient}
            >
              <Text style={styles.alertText}>🚨 ALERTA</Text>
              <Text style={styles.classText}>Choro Detectado</Text>
              <Text style={styles.probabilityText}>
                {probabilidade.toFixed(1)}% de certeza
              </Text>
              <ProgressBar value={probabilidade / 100} color="#ff6b6b" />
            </LinearGradient>
          ) : (
            <LinearGradient
              colors={['#51cf6640', '#51cf6620']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.resultGradient}
            >
              <Text style={styles.alertText}>✓ NORMAL</Text>
              <Text style={styles.classText}>Sem Choro</Text>
              <Text style={styles.probabilityText}>
                {(100 - probabilidade).toFixed(1)}% de certeza
              </Text>
              <ProgressBar value={(100 - probabilidade) / 100} color="#51cf66" />
            </LinearGradient>
          )}
        </View>
      )}

      {/* Informações de Tempo */}
      {isMonitoring && (
        <View style={styles.timeInfo}>
          <Text style={styles.timeText}>
            Monitorando em tempo real...
          </Text>
        </View>
      )}
    </View>
  );
};

interface ProgressBarProps {
  value: number;
  color: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ value, color }) => (
  <View style={styles.progressBarContainer}>
    <View
      style={[
        styles.progressBarFill,
        { width: `${Math.min(value * 100, 100)}%`, backgroundColor: color },
      ]}
    />
  </View>
);

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 20,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: '#2d2d2d',
  },
  indicatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  indicatorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  resultContainer: {
    marginTop: 16,
  },
  resultGradient: {
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#ff6b6b',
  },
  alertText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ff6b6b',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  classText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 8,
  },
  probabilityText: {
    fontSize: 14,
    color: '#b0b0b0',
    marginBottom: 12,
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: '#3d3d3d',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  timeInfo: {
    marginTop: 16,
    alignItems: 'center',
  },
  timeText: {
    fontSize: 12,
    color: '#808080',
    fontStyle: 'italic',
  },
});
