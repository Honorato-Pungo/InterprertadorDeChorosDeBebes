import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { InferenciaResult, type ClasseChoro } from '@services/inferenciaService';

const INFORMACOES: Record<ClasseChoro, { title: string; description: string }> = {
  Desconforto: { title: 'Possível desconforto', description: 'Verifique a fralda, a temperatura, a roupa e se o bebé precisa de mudar de posição.' },
  'Dor de Barriga': { title: 'Possível dor de barriga', description: 'Observe sinais de gases ou cólicas. Procure orientação profissional se o choro for intenso ou persistente.' },
  Fome: { title: 'Possível fome', description: 'Considere oferecer alimento, respeitando a rotina habitual do bebé.' },
  Inválido: { title: 'Áudio não identificado', description: 'Não foi possível reconhecer um padrão de choro com segurança. Grave novamente num local mais silencioso.' },
  Sono: { title: 'Possível sono', description: 'Reduza os estímulos e experimente uma rotina tranquila de descanso.' },
};
export const ResultadoDeteccao: React.FC<{ resultado?: InferenciaResult; isVisible?: boolean }> = ({ resultado, isVisible = true }) => {
  if (!resultado || !isVisible) return null;
  const info = INFORMACOES[resultado.classe];
  return <View style={styles.card}>
    <Text style={styles.label}>CLASSE PREVISTA</Text><Text style={styles.className}>{resultado.classe}</Text>
    <View style={styles.featured}><Text style={styles.featuredLabel}>Probabilidade da classe prevista</Text><Text style={styles.featuredValue}>{resultado.probabilidade.toFixed(1)}%</Text></View>
    <View style={styles.info}><Text style={styles.infoTitle}>{info.title}</Text><Text style={styles.infoText}>{info.description}</Text></View>
    <Text style={styles.allTitle}>Todas as probabilidades</Text>
    {resultado.probabilidades.map((item) => <View style={styles.row} key={item.indice}><Text style={styles.rowLabel}>{item.classe}</Text><Text style={styles.rowValue}>{item.probabilidade.toFixed(1)}%</Text><View style={styles.track}><View style={[styles.fill, { width: `${Math.min(item.probabilidade, 100)}%` }]} /></View></View>)}
    <Text style={styles.disclaimer}>Esta classificação não substitui a avaliação de um profissional de saúde.</Text>
  </View>;
};
const styles = StyleSheet.create({ card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 18, borderWidth: 1, borderColor: '#DCEBFC' }, label: { color: '#6F8EAD', fontSize: 11, letterSpacing: 0.8, fontWeight: '800' }, className: { color: '#2474D1', fontWeight: '800', fontSize: 27, marginTop: 6, marginBottom: 17 }, featured: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#EAF4FF', borderRadius: 11, padding: 12 }, featuredLabel: { color: '#537493', fontSize: 12, flex: 1 }, featuredValue: { color: '#2474D1', fontSize: 20, fontWeight: '800' }, info: { backgroundColor: '#F4F9FF', borderRadius: 11, padding: 13, marginTop: 14 }, infoTitle: { color: '#28577E', fontWeight: '800', fontSize: 14, marginBottom: 4 }, infoText: { color: '#5B7890', fontSize: 12, lineHeight: 18 }, allTitle: { color: '#315D83', fontWeight: '800', fontSize: 14, marginTop: 19, marginBottom: 3 }, row: { paddingVertical: 9 }, rowLabel: { color: '#506D84', fontSize: 12, fontWeight: '700' }, rowValue: { color: '#2474D1', fontSize: 12, fontWeight: '800', position: 'absolute', right: 0, top: 9 }, track: { height: 5, backgroundColor: '#E5EFF9', borderRadius: 4, marginTop: 6, overflow: 'hidden' }, fill: { height: '100%', backgroundColor: '#4A98F2', borderRadius: 4 }, disclaimer: { color: '#8B9CAD', fontSize: 11, lineHeight: 16, marginTop: 15 } });
