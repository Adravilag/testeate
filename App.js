import React, { useMemo } from 'react';
import { LogBox, Platform, StatusBar as RNStatusBar, View } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import HomeScreen from './src/screens/HomeScreen';
import AddTestScreen from './src/screens/AddTestScreen';
import ConfigureAnswersScreen from './src/screens/ConfigureAnswersScreen';
import TakeTestScreen from './src/screens/TakeTestScreen';
import ResultsScreen from './src/screens/ResultsScreen';
import TestDetailsScreen from './src/screens/TestDetailsScreen';
import StatsScreen from './src/screens/StatsScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import ManageQuestionsScreen from './src/screens/ManageQuestionsScreen';

// Ignorar warnings de scroll anidado en Android (son warnings conocidos, no errores)
LogBox.ignoreLogs([
  'VirtualizedLists should never be nested',
  'Each child in a list should have a unique',
]);

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { theme, isDark } = useTheme();
  
  const navigationTheme = useMemo(() => ({
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme : DefaultTheme).colors,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.text,
      border: theme.colors.border,
      primary: theme.colors.primary,
    },
  }), [isDark, theme]);

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} translucent backgroundColor="transparent" />
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: theme.colors.headerBackground,
          },
          headerTintColor: theme.colors.headerText,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          headerShadowVisible: true,
          headerBackTitleVisible: false,
          // Asegurar que el header respete el safe area en Android
          headerStatusBarHeight: Platform.OS === 'android' ? RNStatusBar.currentHeight : undefined,
          // Evitar destello blanco en transiciones
          contentStyle: {
            backgroundColor: theme.colors.background,
          },
          animation: 'fade',
        }}
      >
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ title: 'Testeate - Mis Tests' }}
        />
        <Stack.Screen 
          name="AddTest" 
          component={AddTestScreen} 
          options={{ title: 'Añadir Test' }}
        />
        <Stack.Screen 
          name="ConfigureAnswers" 
          component={ConfigureAnswersScreen} 
          options={{ title: 'Configurar Respuestas' }}
        />
        <Stack.Screen 
          name="TakeTest" 
          component={TakeTestScreen} 
          options={{ title: 'Realizar Test' }}
        />
        <Stack.Screen 
          name="Results" 
          component={ResultsScreen} 
          options={{ title: 'Resultados' }}
        />
        <Stack.Screen 
          name="TestDetails" 
          component={TestDetailsScreen} 
          options={{ title: 'Detalles del Test' }}
        />
        <Stack.Screen 
          name="Stats" 
          component={StatsScreen} 
          options={{ title: 'Estadísticas' }}
        />
        <Stack.Screen 
          name="History" 
          component={HistoryScreen} 
          options={{ title: 'Historial' }}
        />
        <Stack.Screen 
          name="ManageQuestions" 
          component={ManageQuestionsScreen} 
          options={{ title: 'Gestionar Preguntas' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// Wrapper que usa el tema cargado para el fondo
function ThemedApp() {
  const { theme, isLoading } = useTheme();
  
  // Mientras carga, mostrar pantalla con el color del tema actual
  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {!isLoading && <AppNavigator />}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ThemedApp />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
