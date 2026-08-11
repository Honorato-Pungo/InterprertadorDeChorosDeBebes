import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import type { ClasseChoro } from '@services/inferenciaService';

export interface IndicadorEstadoProps {
  classe?: ClasseChoro;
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
  const isInvalid = classe === 'Inválido';
  const hasClassification = Boolean(classe);

  useEffect(() => {
    if (status === 'alert') {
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
  }, [pulseAnim, status]);

  const indicatorColor = getStatusColor(status);

  return (
    <View style={styles.container}>
      <View style={styles.indicatorContainer}>
        <Animated.View
          style={[
            styles.indicatorDot,
            { backgroundColor: indicatorColor, transform: [{ scale: pulseAnim }] },
          ]}
        />
        <Text style={[styles.statusText, { color: indicatorColor }]}>
          {getStatusText(status)}
        </Text>
      </View>

      {hasClassification && (
        <View style={styles.resultContainer}>
          <LinearGradient
            colors={isInvalid ? ['#ffd43b40', '#ffd43b20'] : ['#51cf6640', '#51cf6620']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.resultGradient}
          >
            <Text style={[styles.alertText, { color: isInvalid ? '#ffd43b' : '#51cf66' }]}>
              {isInvalid ? 'AUDIO INVALIDO' : 'CLASSIFICADO'}
            </Text>
            <Text style={styles.classText}>{classe}</Text>
            <Text style={styles.probabilityText}>
              {probabilidade.toFixed(1)}% de probabilidade
            </Text>
            <ProgressBar
              value={probabilidade / 100}
              color={isInvalid ? '#ffd43b' : '#51cf66'}
            />
          </LinearGradient>
        </View>
      )}

      {isMonitoring && (
        <View style={styles.timeInfo}>
          <Text style={styles.timeText}>Monitorando em tempo real...</Text>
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

function getStatusColor(status: IndicadorEstadoProps['status']): string {
  switch (status) {
    case 'recording':
      return '#ff6b6b';
    case 'processing':
      return '#ffd43b';
    case 'alert':
      return '#51cf66';
    default:
      return '#51cf66';
  }
}

function getStatusText(status: IndicadorEstadoProps['status']): string {
  switch (status) {
    case 'recording':
      return 'Gravando audio...';
    case 'processing':
      return 'Processando audio...';
    case 'alert':
      return 'Classificacao concluida';
    default:
      return 'Sistema pronto';
  }
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 20,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: '#2d2d2d',
    backgroundColor: '#1e1e1e',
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
    borderLeftColor: '#51cf66',
  },
  alertText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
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
