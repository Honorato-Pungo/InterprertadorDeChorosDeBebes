import 'react-native-url-polyfill/auto';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { HistoricoScreen, type HistoricoChoro } from '@screens/HistoricoScreen';
import { HomeScreen } from '@screens/HomeScreen';
import { SobreScreen } from '@screens/SobreScreen';
import type { InferenciaResult } from '@services/inferenciaService';
import { historicoService } from '@services/historicoService';

type Page = 'home' | 'historico' | 'sobre';

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [historico, setHistorico] = useState<HistoricoChoro[]>([]);
  useEffect(() => { void historicoService.carregar().then(setHistorico); }, []);
  const addToHistory = (resultado: InferenciaResult) => setHistorico((current) => {
    if (current.some((item) => item.timestamp === resultado.timestamp)) return current;
    const updated = [{ classe: resultado.classe, probabilidade: resultado.probabilidade, timestamp: resultado.timestamp }, ...current];
    void historicoService.guardar(updated);
    return updated;
  });
  const clearHistory = () => {
    setHistorico([]);
    void historicoService.limpar();
  };

  return <GestureHandlerRootView style={styles.app}>
    <View style={styles.page}>
      {page === 'home' && <HomeScreen onClassification={addToHistory} />}
      {page === 'historico' && <HistoricoScreen historico={historico} onClear={clearHistory} />}
      {page === 'sobre' && <SobreScreen />}
    </View>
    <View style={styles.navigation}>
      <Tab icon="⌂" label="Início" active={page === 'home'} onPress={() => setPage('home')} />
      <Tab icon="◷" label="Histórico" active={page === 'historico'} onPress={() => setPage('historico')} />
      <Tab icon="ⓘ" label="Sobre" active={page === 'sobre'} onPress={() => setPage('sobre')} />
    </View>
  </GestureHandlerRootView>;
}

const Tab: React.FC<{ icon: string; label: string; active: boolean; onPress: () => void }> = ({ icon, label, active, onPress }) => <TouchableOpacity style={styles.tab} onPress={onPress}><Text style={[styles.tabIcon, active && styles.tabActive]}>{icon}</Text><Text style={[styles.tabLabel, active && styles.tabActive]}>{label}</Text></TouchableOpacity>;
const styles = StyleSheet.create({ app: { flex: 1, backgroundColor: '#FFFDF1' }, page: { flex: 1 }, navigation: { height: 68, flexDirection: 'row', backgroundColor: '#FFFCED', borderTopWidth: 1, borderColor: '#E0EAF7', paddingHorizontal: 18, paddingTop: 8 }, tab: { flex: 1, alignItems: 'center', justifyContent: 'center' }, tabIcon: { color: '#A8A59A', fontSize: 21, lineHeight: 24 }, tabLabel: { color: '#A8A59A', fontSize: 11, marginTop: 2, fontWeight: '600' }, tabActive: { color: '#2F80ED', fontWeight: '800' } });
