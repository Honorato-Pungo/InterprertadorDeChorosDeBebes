/**
 * Componente Resultado da Detecção
 * Exibe detalhadamente o resultado da análise de choro
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { InferenciaResult } from '@services/inferenciaService';

export interface ResultadoDeteccaoProps {
  resultado?: InferenciaResult;
  isVisible?: boolean;
}

export const ResultadoDeteccao: React.FC<ResultadoDeteccaoProps> = ({
  resultado,
  isVisible = true,
}) => {
  if (!isVisible || !resultado) {
    return null;
  }

  const isChoro = resultado.classe === 'Choro';
  const barColor = isChoro ? '#ff6b6b' : '#51cf66';
  const backgroundColor = isChoro ? '#ff6b6b15' : '#51cf6615';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor }]}
      scrollEnabled={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Análise de Áudio</Text>
        <Text style={styles.headerSubtitle}>
          {new Date(resultado.timestamp).toLocaleTimeString()}
        </Text>
      </View>

      {/* Classe Detectada */}
      <View style={[styles.section, styles.classeSection]}>
        <Text style={styles.sectionLabel}>Classe Detectada</Text>
        <View
          style={[
            styles.classeBadge,
            {
              backgroundColor: barColor,
              borderColor: barColor,
            },
          ]}
        >
          <Text style={styles.classeText}>
            {isChoro ? '👶 CHORO' : '😊 NÃO CHORO'}
          </Text>
        </View>
      </View>

      {/* Probabilidade */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Probabilidade de Choro</Text>
        <View style={styles.probabilityContainer}>
          <Text style={[styles.probabilityText, { color: barColor }]}>
            {resultado.probabilidadeChoro.toFixed(2)}%
          </Text>
          <View
            style={[
              styles.probabilityBar,
              {
                backgroundColor: barColor,
                width: `${resultado.probabilidadeChoro}%`,
              },
            ]}
          />
        </View>
        <View style={styles.probabilityRange}>
          <Text style={styles.rangeLabel}>0%</Text>
          <Text style={styles.rangeLabel}>50%</Text>
          <Text style={styles.rangeLabel}>100%</Text>
        </View>
      </View>

      {/* Confiança */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Nível de Confiança</Text>
        <View style={styles.confiancaContainer}>
          <Text style={styles.confiancaText}>
            {(resultado.confianca * 100).toFixed(1)}%
          </Text>
          <View style={styles.confiancaBarContainer}>
            <View
              style={[
                styles.confiancaBar,
                {
                  width: `${resultado.confianca * 100}%`,
                },
              ]}
            />
          </View>
        </View>
      </View>

      {/* Interpretação */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Interpretação</Text>
        <View style={styles.interpretacaoBox}>
          <Text style={styles.interpretacaoText}>
            {getInterpretacao(resultado.probabilidadeChoro)}
          </Text>
        </View>
      </View>

      {/* Recomendações */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Recomendações</Text>
        {getRecomendacoes(resultado.probabilidadeChoro).map((rec, idx) => (
          <View key={idx} style={styles.recommendationItem}>
            <Text style={styles.recommendationBullet}>•</Text>
            <Text style={styles.recommendationText}>{rec}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

function getInterpretacao(probabilidade: number): string {
  if (probabilidade >= 90) {
    return '⚠️ Choro muito provável. Recomenda-se ação imediata.';
  } else if (probabilidade >= 70) {
    return '⚠️ Forte indicação de choro. Observe o comportamento da criança.';
  } else if (probabilidade >= 50) {
    return '⚠️ Possível choro detectado. Recomenda-se verificação.';
  } else if (probabilidade >= 30) {
    return 'Baixa probabilidade de choro. Criança aparenta estar bem.';
  } else {
    return '✓ Nenhum choro detectado. Criança está calma.';
  }
}

function getRecomendacoes(probabilidade: number): string[] {
  const recomendacoes = [];

  if (probabilidade >= 50) {
    recomendacoes.push('Verifique as necessidades básicas da criança');
    recomendacoes.push('Certifique-se de que a criança está bem alimentada');
    recomendacoes.push('Verifique se há desconforto (fralda, roupas)');
    recomendacoes.push('Considere confortar a criança com carinho');
  } else {
    recomendacoes.push('Criança está em estado tranquilo');
    recomendacoes.push('Continue monitorando regularmente');
    recomendacoes.push('Mantenha o ambiente seguro e confortável');
  }

  if (probabilidade < 20 || probabilidade > 80) {
    recomendacoes.push('Modelo muito confiante - resultado altamente confiável');
  }

  return recomendacoes;
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    marginVertical: 12,
  },
  header: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#3d3d3d',
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#808080',
  },
  section: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#b0b0b0',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  classeSection: {
    alignItems: 'center',
  },
  classeBadge: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 2,
  },
  classeText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  probabilityContainer: {
    marginBottom: 8,
  },
  probabilityText: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  probabilityBar: {
    height: 24,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 40,
  },
  probabilityRange: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  rangeLabel: {
    fontSize: 11,
    color: '#808080',
    fontWeight: '500',
  },
  confiancaContainer: {
    marginBottom: 8,
  },
  confiancaText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#51cf66',
    marginBottom: 8,
  },
  confiancaBarContainer: {
    height: 8,
    backgroundColor: '#3d3d3d',
    borderRadius: 4,
    overflow: 'hidden',
  },
  confiancaBar: {
    height: '100%',
    backgroundColor: '#51cf66',
    borderRadius: 4,
  },
  interpretacaoBox: {
    backgroundColor: '#2d2d2d',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#51cf66',
  },
  interpretacaoText: {
    fontSize: 13,
    color: '#e0e0e0',
    lineHeight: 18,
  },
  recommendationItem: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'flex-start',
  },
  recommendationBullet: {
    color: '#51cf66',
    fontSize: 16,
    marginRight: 8,
    fontWeight: '700',
  },
  recommendationText: {
    fontSize: 13,
    color: '#b0b0b0',
    flex: 1,
    lineHeight: 18,
  },
});
