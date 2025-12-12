import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { getProgressStats } from '../utils/storage';
import { useTheme } from '../context/ThemeContext';
import { CalendarIcon, ChartBarIcon, TrophyIcon, BooksIcon } from '../components/Icons';
import { StatsScreenSkeleton } from '../components/Skeleton';

const screenWidth = Dimensions.get('window').width;

export default function StatsScreen() {
  const { theme } = useTheme();
  const [stats, setStats] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async () => {
    const progressStats = await getProgressStats();
    setStats(progressStats);
  };

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  const formatTime = (seconds) => {
    if (!seconds) return '0m';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins > 60) {
      const hours = Math.floor(mins / 60);
      const remainingMins = mins % 60;
      return `${hours}h ${remainingMins}m`;
    }
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  const getBarHeight = (value, maxValue) => {
    if (maxValue === 0) return 0;
    return Math.max((value / maxValue) * 100, value > 0 ? 10 : 0);
  };

  if (!stats) {
    return (
      <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <StatsScreenSkeleton />
      </ScrollView>
    );
  }

  const maxTests = Math.max(...stats.dailyBreakdown.map(d => d.testsCompleted), 1);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]} edges={['bottom']}>
      <ScrollView
        style={[styles.container, { backgroundColor: theme.colors.background }]}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
      {/* Estadísticas de Hoy */}
      <View style={[styles.section, { backgroundColor: theme.colors.card }]}>
        <View style={styles.sectionHeader}>
          <CalendarIcon size={20} color={theme.colors.text} />
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}> Hoy</Text>
        </View>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.statValue, { color: theme.colors.primary }]}>{stats.today.testsCompleted}</Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Tests</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.statValue, { color: theme.colors.primary }]}>{stats.today.questionsAnswered}</Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Preguntas</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.statValue, { color: theme.colors.primary }]}>{stats.today.averageScore.toFixed(0)}%</Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Media</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.statValue, { color: theme.colors.primary }]}>{formatTime(stats.today.totalTime)}</Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Tiempo</Text>
          </View>
        </View>
      </View>

      {/* Estadísticas Semanales */}
      <View style={[styles.section, { backgroundColor: theme.colors.card }]}>
        <View style={styles.sectionHeader}>
          <ChartBarIcon size={20} color={theme.colors.text} />
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}> Esta Semana</Text>
        </View>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.statValue, { color: theme.colors.primary }]}>{stats.week.testsCompleted}</Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Tests</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.statValue, { color: theme.colors.primary }]}>{stats.week.questionsAnswered}</Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Preguntas</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.statValue, { color: theme.colors.primary }]}>{stats.week.averageScore.toFixed(0)}%</Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Media</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.statValue, { color: theme.colors.success }]}>
              {stats.week.bestScore.toFixed(0)}%
            </Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Mejor</Text>
          </View>
        </View>

        {/* Gráfico de barras semanal */}
        <View style={styles.chartContainer}>
          <Text style={[styles.chartTitle, { color: theme.colors.textSecondary }]}>Actividad Diaria</Text>
          <View style={styles.chart}>
            {stats.dailyBreakdown.map((day, index) => (
              <View key={index} style={styles.barContainer}>
                <View style={styles.barWrapper}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: `${getBarHeight(day.testsCompleted, maxTests)}%`,
                        backgroundColor: day.testsCompleted > 0 ? theme.colors.primary : theme.colors.border
                      }
                    ]}
                  />
                </View>
                <Text style={[styles.barLabel, { color: theme.colors.textSecondary }]}>{day.day}</Text>
                {day.testsCompleted > 0 && (
                  <Text style={[styles.barValue, { color: theme.colors.primary }]}>{day.testsCompleted}</Text>
                )}
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Estadísticas Generales */}
      <View style={[styles.section, { backgroundColor: theme.colors.card }]}>
        <View style={styles.sectionHeader}>
          <TrophyIcon size={20} color={theme.colors.iconTrophy || '#FFD700'} />
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}> Total General</Text>
        </View>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, styles.statCardWide, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.statValue, { color: theme.colors.primary }]}>{stats.allTime.testsCompleted}</Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Tests Completados</Text>
          </View>
          <View style={[styles.statCard, styles.statCardWide, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.statValue, { color: theme.colors.primary }]}>{stats.allTime.questionsAnswered}</Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Preguntas Respondidas</Text>
          </View>
        </View>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.statValue, { color: theme.colors.primary }]}>
              {stats.allTime.questionsAnswered > 0
                ? ((stats.allTime.correctAnswers / stats.allTime.questionsAnswered) * 100).toFixed(0)
                : 0}%
            </Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Aciertos</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.statValue, { color: theme.colors.primary }]}>{stats.allTime.averageScore.toFixed(0)}%</Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Media</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.statValue, { color: theme.colors.success }]}>
              {stats.allTime.bestScore.toFixed(0)}%
            </Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Mejor</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.statValue, { color: theme.colors.primary }]}>{formatTime(stats.allTime.totalTime)}</Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Tiempo Total</Text>
          </View>
        </View>
      </View>

      {/* Info adicional */}
      <View style={[styles.infoSection, { backgroundColor: theme.colors.primaryLight }]}>
        <View style={styles.infoRow}>
          <BooksIcon size={18} color={theme.colors.text} />
          <Text style={[styles.infoText, { color: theme.colors.text }]}>
            {stats.totalTests} tests disponibles en tu biblioteca
          </Text>
        </View>
      </View>
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
  },
  section: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    borderRadius: 10,
    padding: 16,
    marginBottom: 10,
    alignItems: 'center',
  },
  statCardWide: {
    width: '48%',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  chartContainer: {
    marginTop: 16,
  },
  chartTitle: {
    fontSize: 14,
    marginBottom: 12,
  },
  chart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    paddingTop: 20,
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
  },
  barWrapper: {
    height: 80,
    width: 24,
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 4,
  },
  barLabel: {
    fontSize: 11,
    marginTop: 6,
  },
  barValue: {
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 2,
  },
  infoSection: {
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: {
    fontSize: 14,
    marginLeft: 6,
  },
});
