import React from 'react';
import { LogBox } from 'react-native';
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

// Ignorar warnings de scroll anidado en Android (son warnings conocidos, no errores)
LogBox.ignoreLogs([
  'VirtualizedLists should never be nested',
  'Each child in a list should have a unique',
]);

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { theme, isDark } = useTheme();
  
  const navigationTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme : DefaultTheme).colors,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.text,
      border: theme.colors.border,
      primary: theme.colors.primary,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar style="light" />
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
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppNavigator />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
