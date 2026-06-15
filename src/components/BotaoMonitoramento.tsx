/**
 * Componente Botão de Monitoramento
 * Responsável por iniciar e parar o monitoramento de choro
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from 'react-native';

export interface BotaoMonitoramentoProps {
  isMonitoring: boolean;
  isLoading?: boolean;
  onPressStart?: () => void;
  onPressStop?: () => void;
  disabled?: boolean;
}

export const BotaoMonitoramento: React.FC<BotaoMonitoramentoProps> = ({
  isMonitoring,
  isLoading = false,
  onPressStart,
  onPressStop,
  disabled = false,
}) => {
  const handlePress = () => {
    if (isMonitoring) {
      onPressStop?.();
    } else {
      onPressStart?.();
    }
  };

  const buttonStyle = [
    styles.button,
    isMonitoring && styles.buttonStop,
    (isLoading || disabled) && styles.buttonDisabled,
  ];

  const textColor = isMonitoring ? '#ff6b6b' : '#51cf66';

  return (
    <TouchableOpacity
      style={buttonStyle}
      onPress={handlePress}
      disabled={isLoading || disabled}
      activeOpacity={0.7}
    >
      <View style={styles.buttonContent}>
        {isLoading ? (
          <ActivityIndicator color={textColor} size="large" />
        ) : (
          <>
            <Text style={[styles.buttonText, { color: textColor }]}>
              {isMonitoring ? '⏹️  Parar Monitoramento' : '🎤  Iniciar Monitoramento'}
            </Text>
            {isMonitoring && (
              <View style={styles.recordingIndicator}>
                <View style={styles.recordingDot} />
                <Text style={styles.recordingText}>Gravando...</Text>
              </View>
            )}
          </>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginVertical: 12,
    borderWidth: 2,
    borderColor: '#51cf66',
    alignItems: 'center',
  },
  buttonStop: {
    borderColor: '#ff6b6b',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonContent: {
    alignItems: 'center',
    width: '100%',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ff6b6b',
    marginRight: 8,
  },
  recordingText: {
    color: '#ff6b6b',
    fontSize: 12,
    fontWeight: '500',
  },
});
