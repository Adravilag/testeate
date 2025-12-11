import AsyncStorage from '@react-native-async-storage/async-storage';

const TESTS_KEY = '@testeate_tests';
const RESULTS_KEY = '@testeate_results';

/**
 * Guarda un nuevo test
 */
export const saveTest = async (test) => {
  try {
    const tests = await getTests();
    const newTest = {
      ...test,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    tests.push(newTest);
    await AsyncStorage.setItem(TESTS_KEY, JSON.stringify(tests));
    return newTest;
  } catch (error) {
    console.error('Error guardando test:', error);
    throw error;
  }
};

/**
 * Obtiene todos los tests
 */
export const getTests = async () => {
  try {
    const testsJson = await AsyncStorage.getItem(TESTS_KEY);
    return testsJson ? JSON.parse(testsJson) : [];
  } catch (error) {
    console.error('Error obteniendo tests:', error);
    return [];
  }
};

/**
 * Obtiene un test por ID
 */
export const getTestById = async (testId) => {
  try {
    const tests = await getTests();
    return tests.find(t => t.id === testId) || null;
  } catch (error) {
    console.error('Error obteniendo test:', error);
    return null;
  }
};

/**
 * Actualiza un test existente
 */
export const updateTest = async (testId, updates) => {
  try {
    const tests = await getTests();
    const index = tests.findIndex(t => t.id === testId);
    if (index !== -1) {
      tests[index] = {
        ...tests[index],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      await AsyncStorage.setItem(TESTS_KEY, JSON.stringify(tests));
      return tests[index];
    }
    return null;
  } catch (error) {
    console.error('Error actualizando test:', error);
    throw error;
  }
};

/**
 * Elimina un test
 */
export const deleteTest = async (testId) => {
  try {
    const tests = await getTests();
    const filteredTests = tests.filter(t => t.id !== testId);
    await AsyncStorage.setItem(TESTS_KEY, JSON.stringify(filteredTests));
    
    // También eliminar resultados asociados
    const results = await getResults();
    const filteredResults = results.filter(r => r.testId !== testId);
    await AsyncStorage.setItem(RESULTS_KEY, JSON.stringify(filteredResults));
    
    return true;
  } catch (error) {
    console.error('Error eliminando test:', error);
    throw error;
  }
};

/**
 * Guarda el resultado de un test
 */
export const saveResult = async (result) => {
  try {
    const results = await getResults();
    const newResult = {
      ...result,
      id: Date.now().toString(),
      completedAt: new Date().toISOString()
    };
    results.push(newResult);
    await AsyncStorage.setItem(RESULTS_KEY, JSON.stringify(results));
    return newResult;
  } catch (error) {
    console.error('Error guardando resultado:', error);
    throw error;
  }
};

/**
 * Obtiene todos los resultados
 */
export const getResults = async () => {
  try {
    const resultsJson = await AsyncStorage.getItem(RESULTS_KEY);
    return resultsJson ? JSON.parse(resultsJson) : [];
  } catch (error) {
    console.error('Error obteniendo resultados:', error);
    return [];
  }
};

/**
 * Obtiene resultados de un test específico
 */
export const getResultsByTestId = async (testId) => {
  try {
    const results = await getResults();
    return results.filter(r => r.testId === testId);
  } catch (error) {
    console.error('Error obteniendo resultados:', error);
    return [];
  }
};

/**
 * Verifica si un test está configurado (tiene respuestas correctas)
 */
export const isTestConfigured = (test) => {
  if (!test || !test.questions) return false;
  return test.questions.every(q => q.correctAnswer !== null);
};

/**
 * Calcula estadísticas de un test
 */
export const calculateTestStats = async (testId) => {
  const results = await getResultsByTestId(testId);
  if (results.length === 0) {
    return {
      attempts: 0,
      averageScore: 0,
      bestScore: 0,
      lastAttempt: null
    };
  }
  
  const scores = results.map(r => r.score);
  return {
    attempts: results.length,
    averageScore: scores.reduce((a, b) => a + b, 0) / scores.length,
    bestScore: Math.max(...scores),
    lastAttempt: results[results.length - 1].completedAt
  };
};

/**
 * Obtiene estadísticas de progreso diario y semanal
 */
export const getProgressStats = async () => {
  try {
    const results = await getResults();
    const tests = await getTests();
    const now = new Date();
    
    // Inicio del día actual (medianoche)
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    // Inicio de la semana (lunes)
    const dayOfWeek = now.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() + mondayOffset);
    
    // Filtrar resultados de hoy
    const todayResults = results.filter(r => new Date(r.completedAt) >= todayStart);
    
    // Filtrar resultados de esta semana
    const weekResults = results.filter(r => new Date(r.completedAt) >= weekStart);
    
    // Calcular estadísticas diarias
    const todayStats = calculatePeriodStats(todayResults);
    
    // Calcular estadísticas semanales
    const weekStats = calculatePeriodStats(weekResults);
    
    // Estadísticas por día de la semana
    const dailyBreakdown = [];
    for (let i = 0; i < 7; i++) {
      const dayStart = new Date(weekStart);
      dayStart.setDate(weekStart.getDate() + i);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayStart.getDate() + 1);
      
      const dayResults = results.filter(r => {
        const date = new Date(r.completedAt);
        return date >= dayStart && date < dayEnd;
      });
      
      dailyBreakdown.push({
        day: getDayName(i),
        date: dayStart.toISOString().split('T')[0],
        ...calculatePeriodStats(dayResults)
      });
    }
    
    // Estadísticas generales
    const allTimeStats = calculatePeriodStats(results);
    
    return {
      today: todayStats,
      week: weekStats,
      dailyBreakdown,
      allTime: allTimeStats,
      totalTests: tests.length
    };
  } catch (error) {
    console.error('Error calculando estadísticas:', error);
    return null;
  }
};

/**
 * Calcula estadísticas para un período
 */
const calculatePeriodStats = (results) => {
  if (results.length === 0) {
    return {
      testsCompleted: 0,
      questionsAnswered: 0,
      correctAnswers: 0,
      averageScore: 0,
      bestScore: 0,
      totalTime: 0
    };
  }
  
  const questionsAnswered = results.reduce((sum, r) => sum + (r.totalQuestions || 0), 0);
  const correctAnswers = results.reduce((sum, r) => sum + (r.correctAnswers || 0), 0);
  const scores = results.map(r => r.score || 0);
  const totalTime = results.reduce((sum, r) => sum + (r.duration || 0), 0);
  
  return {
    testsCompleted: results.length,
    questionsAnswered,
    correctAnswers,
    averageScore: scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0,
    bestScore: scores.length > 0 ? Math.max(...scores) : 0,
    totalTime
  };
};

/**
 * Obtiene el nombre del día
 */
const getDayName = (dayIndex) => {
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  return days[dayIndex];
};
