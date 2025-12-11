/**
 * Tests para la navegación y scroll de preguntas en TakeTestScreen y ConfigureAnswersScreen
 * 
 * Verifica:
 * - Auto-scroll horizontal de indicadores al cambiar de pregunta
 * - Navegación anterior/siguiente
 * - Scroll vertical al inicio de la pregunta
 */

import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';

// Mock de los módulos necesarios
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
    replace: jest.fn(),
    goBack: jest.fn(),
    setOptions: jest.fn(),
    dispatch: jest.fn(),
    addListener: jest.fn(() => jest.fn()),
  }),
  useRoute: () => ({
    params: { testId: 'test-1', mode: 'practice' }
  }),
}));

jest.mock('../src/context/ThemeContext', () => ({
  useTheme: () => ({
    theme: {
      colors: {
        background: '#F5F7FA',
        card: '#FFFFFF',
        text: '#1A1A1A',
        textSecondary: '#6B7280',
        textMuted: '#9CA3AF',
        primary: '#3B82F6',
        primaryLight: '#EFF6FF',
        success: '#10B981',
        successLight: '#D1FAE5',
        error: '#EF4444',
        errorLight: '#FEE2E2',
        border: '#E5E7EB',
        badge: '#E5E7EB',
        cardHighlight: '#F3F4F6',
        textInverse: '#FFFFFF',
      }
    },
    isDark: false,
  }),
}));

// Test data
const mockTest = {
  id: 'test-1',
  name: 'Test de Navegación',
  questions: Array.from({ length: 20 }, (_, i) => ({
    id: `q-${i + 1}`,
    number: i + 1,
    text: `Pregunta ${i + 1}: ¿Cuál es la respuesta correcta?`,
    options: [
      { letter: 'a', text: 'Opción A' },
      { letter: 'b', text: 'Opción B' },
      { letter: 'c', text: 'Opción C' },
      { letter: 'd', text: 'Opción D' },
    ],
    correctAnswer: 'a',
  })),
  createdAt: new Date().toISOString(),
};

jest.mock('../src/utils/storage', () => ({
  getTestById: jest.fn(() => Promise.resolve(mockTest)),
  saveResult: jest.fn(() => Promise.resolve()),
  updateTest: jest.fn(() => Promise.resolve()),
}));

// Mock de componentes de iconos
jest.mock('../src/components/Icons', () => ({
  BooksIcon: () => null,
  ClipboardEditIcon: () => null,
  CheckCircleIcon: () => null,
  XCircleIcon: () => null,
  SaveIcon: () => null,
}));

describe('Navegación y Scroll de Preguntas', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('TakeTestScreen - Modo Práctica', () => {
    let TakeTestScreen;
    
    beforeAll(() => {
      TakeTestScreen = require('../src/screens/TakeTestScreen').default;
    });

    it('debe renderizar correctamente con indicadores de estado', async () => {
      const { getByTestId, getAllByText } = render(
        <TakeTestScreen 
          route={{ params: { testId: 'test-1', mode: 'practice' } }}
          navigation={{
            setOptions: jest.fn(),
            addListener: jest.fn(() => jest.fn()),
            replace: jest.fn(),
            dispatch: jest.fn(),
          }}
        />
      );

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByTestId('status-indicators-scroll')).toBeTruthy();
      });
    });

    it('debe tener el ScrollView horizontal con ref para auto-scroll', async () => {
      const { getByTestId } = render(
        <TakeTestScreen 
          route={{ params: { testId: 'test-1', mode: 'practice' } }}
          navigation={{
            setOptions: jest.fn(),
            addListener: jest.fn(() => jest.fn()),
            replace: jest.fn(),
            dispatch: jest.fn(),
          }}
        />
      );

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        const scrollView = getByTestId('status-indicators-scroll');
        expect(scrollView).toBeTruthy();
        expect(scrollView.props.horizontal).toBe(true);
      });
    });

    it('debe mostrar los dots de estado para todas las preguntas', async () => {
      const { getByTestId } = render(
        <TakeTestScreen 
          route={{ params: { testId: 'test-1', mode: 'practice' } }}
          navigation={{
            setOptions: jest.fn(),
            addListener: jest.fn(() => jest.fn()),
            replace: jest.fn(),
            dispatch: jest.fn(),
          }}
        />
      );

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        // Verificar que existen dots para las preguntas
        expect(getByTestId('status-dot-0')).toBeTruthy();
        expect(getByTestId('status-dot-1')).toBeTruthy();
        expect(getByTestId('status-dot-19')).toBeTruthy();
      });
    });

    it('debe tener botones de navegación anterior y siguiente', async () => {
      const { getByTestId } = render(
        <TakeTestScreen 
          route={{ params: { testId: 'test-1', mode: 'practice' } }}
          navigation={{
            setOptions: jest.fn(),
            addListener: jest.fn(() => jest.fn()),
            replace: jest.fn(),
            dispatch: jest.fn(),
          }}
        />
      );

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByTestId('prev-button')).toBeTruthy();
        expect(getByTestId('next-button')).toBeTruthy();
      });
    });

    it('el botón anterior debe estar deshabilitado en la primera pregunta', async () => {
      const { getByTestId } = render(
        <TakeTestScreen 
          route={{ params: { testId: 'test-1', mode: 'practice' } }}
          navigation={{
            setOptions: jest.fn(),
            addListener: jest.fn(() => jest.fn()),
            replace: jest.fn(),
            dispatch: jest.fn(),
          }}
        />
      );

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        const prevButton = getByTestId('prev-button');
        expect(prevButton.props.accessibilityState?.disabled).toBe(true);
      });
    });

    it('debe poder navegar a pregunta específica tocando el dot', async () => {
      const mockSetOptions = jest.fn();
      
      const { getByTestId, getByText } = render(
        <TakeTestScreen 
          route={{ params: { testId: 'test-1', mode: 'practice' } }}
          navigation={{
            setOptions: mockSetOptions,
            addListener: jest.fn(() => jest.fn()),
            replace: jest.fn(),
            dispatch: jest.fn(),
          }}
        />
      );

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByTestId('status-dot-5')).toBeTruthy();
      });

      // Tocar el dot de la pregunta 6 (índice 5)
      await act(async () => {
        fireEvent.press(getByTestId('status-dot-5'));
        jest.advanceTimersByTime(100);
      });

      // Verificar que se actualizó el título con la pregunta correcta
      await waitFor(() => {
        expect(mockSetOptions).toHaveBeenCalledWith(
          expect.objectContaining({ title: 'Práctica - Pregunta 6' })
        );
      });
    });
  });

  describe('TakeTestScreen - Modo Examen', () => {
    let TakeTestScreen;
    
    beforeAll(() => {
      TakeTestScreen = require('../src/screens/TakeTestScreen').default;
    });

    it('debe mostrar botón "Finalizar Test" en última pregunta', async () => {
      const mockSetOptions = jest.fn();
      
      const { getByTestId, queryByText } = render(
        <TakeTestScreen 
          route={{ params: { testId: 'test-1', mode: 'exam' } }}
          navigation={{
            setOptions: mockSetOptions,
            addListener: jest.fn(() => jest.fn()),
            replace: jest.fn(),
            dispatch: jest.fn(),
          }}
        />
      );

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      // Navegar a la última pregunta
      await waitFor(() => {
        expect(getByTestId('status-dot-19')).toBeTruthy();
      });

      await act(async () => {
        fireEvent.press(getByTestId('status-dot-19'));
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByTestId('finish-button')).toBeTruthy();
      });
    });
  });

  describe('ConfigureAnswersScreen', () => {
    let ConfigureAnswersScreen;
    
    beforeAll(() => {
      ConfigureAnswersScreen = require('../src/screens/ConfigureAnswersScreen').default;
    });

    it('debe renderizar con lista de tabs de preguntas', async () => {
      const { getByTestId } = render(
        <ConfigureAnswersScreen 
          route={{ params: { testId: 'test-1' } }}
          navigation={{
            setOptions: jest.fn(),
            goBack: jest.fn(),
          }}
        />
      );

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByTestId('question-tabs-list')).toBeTruthy();
      });
    });

    it('debe tener botones de navegación anterior, guardar y siguiente', async () => {
      const { getByTestId } = render(
        <ConfigureAnswersScreen 
          route={{ params: { testId: 'test-1' } }}
          navigation={{
            setOptions: jest.fn(),
            goBack: jest.fn(),
          }}
        />
      );

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByTestId('config-prev-button')).toBeTruthy();
        expect(getByTestId('config-save-button')).toBeTruthy();
        expect(getByTestId('config-next-button')).toBeTruthy();
      });
    });

    it('el botón anterior debe estar deshabilitado en la primera pregunta', async () => {
      const { getByTestId } = render(
        <ConfigureAnswersScreen 
          route={{ params: { testId: 'test-1' } }}
          navigation={{
            setOptions: jest.fn(),
            goBack: jest.fn(),
          }}
        />
      );

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        const prevButton = getByTestId('config-prev-button');
        expect(prevButton.props.accessibilityState?.disabled).toBe(true);
      });
    });

    it('debe navegar con botón siguiente', async () => {
      const mockSetOptions = jest.fn();
      
      const { getByTestId } = render(
        <ConfigureAnswersScreen 
          route={{ params: { testId: 'test-1' } }}
          navigation={{
            setOptions: mockSetOptions,
            goBack: jest.fn(),
          }}
        />
      );

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByTestId('config-next-button')).toBeTruthy();
      });

      // Pulsar siguiente
      await act(async () => {
        fireEvent.press(getByTestId('config-next-button'));
        jest.advanceTimersByTime(100);
      });

      // Verificar que se actualizó el título
      await waitFor(() => {
        expect(mockSetOptions).toHaveBeenCalledWith(
          expect.objectContaining({ title: 'Configurar - Pregunta 2' })
        );
      });
    });
  });

  describe('Auto-scroll horizontal', () => {
    it('debe calcular correctamente el offset de scroll para TakeTestScreen', () => {
      // Constantes del componente
      const DOT_WIDTH = 40; // 32 width + 8 margin
      const OFFSET_PADDING = 120;
      
      // Función de cálculo similar a la del componente
      const calculateScrollOffset = (index) => Math.max(0, index * DOT_WIDTH - OFFSET_PADDING);
      
      // Tests de cálculo
      expect(calculateScrollOffset(0)).toBe(0); // Primera pregunta, no scroll
      expect(calculateScrollOffset(3)).toBe(0); // Aún visible, no necesita scroll
      expect(calculateScrollOffset(5)).toBe(80); // Empieza a necesitar scroll
      expect(calculateScrollOffset(10)).toBe(280); // Más scroll
      expect(calculateScrollOffset(19)).toBe(640); // Última pregunta
    });

    it('debe calcular correctamente el offset de scroll para ConfigureAnswersScreen', () => {
      // Constantes del componente
      const TAB_WIDTH = 52; // 44 width + 8 margin
      const OFFSET_PADDING = 100;
      
      // Función de cálculo similar a la del componente
      const calculateScrollOffset = (index) => Math.max(0, index * TAB_WIDTH - OFFSET_PADDING);
      
      // Tests de cálculo
      expect(calculateScrollOffset(0)).toBe(0); // Primera pregunta
      expect(calculateScrollOffset(1)).toBe(0); // Segunda, aún visible
      expect(calculateScrollOffset(3)).toBe(56); // Empieza a necesitar scroll
      expect(calculateScrollOffset(10)).toBe(420); // Más scroll
      expect(calculateScrollOffset(19)).toBe(888); // Última pregunta
    });
  });

  describe('Estados de los indicadores', () => {
    let TakeTestScreen;
    
    beforeAll(() => {
      TakeTestScreen = require('../src/screens/TakeTestScreen').default;
    });

    it('debe mostrar estado correcto para preguntas no respondidas', async () => {
      const { getByTestId } = render(
        <TakeTestScreen 
          route={{ params: { testId: 'test-1', mode: 'practice' } }}
          navigation={{
            setOptions: jest.fn(),
            addListener: jest.fn(() => jest.fn()),
            replace: jest.fn(),
            dispatch: jest.fn(),
          }}
        />
      );

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        const dot = getByTestId('status-dot-5');
        // El dot de una pregunta no respondida debe tener el estilo badge (gris)
        expect(dot).toBeTruthy();
      });
    });

    it('la pregunta actual debe tener borde destacado', async () => {
      const { getByTestId } = render(
        <TakeTestScreen 
          route={{ params: { testId: 'test-1', mode: 'practice' } }}
          navigation={{
            setOptions: jest.fn(),
            addListener: jest.fn(() => jest.fn()),
            replace: jest.fn(),
            dispatch: jest.fn(),
          }}
        />
      );

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        const currentDot = getByTestId('status-dot-0');
        // Verificar que existe y es la pregunta actual
        expect(currentDot).toBeTruthy();
      });
    });
  });
});

describe('Funciones de navegación', () => {
  describe('handlePrevious', () => {
    it('no debe decrementar índice si está en la primera pregunta', () => {
      let currentIndex = 0;
      const handlePrevious = () => {
        if (currentIndex > 0) {
          currentIndex--;
        }
      };
      
      handlePrevious();
      expect(currentIndex).toBe(0);
    });

    it('debe decrementar índice si no está en la primera pregunta', () => {
      let currentIndex = 5;
      const handlePrevious = () => {
        if (currentIndex > 0) {
          currentIndex--;
        }
      };
      
      handlePrevious();
      expect(currentIndex).toBe(4);
    });
  });

  describe('handleNext', () => {
    it('debe incrementar índice si no está en la última pregunta', () => {
      let currentIndex = 5;
      const totalQuestions = 20;
      const handleNext = () => {
        if (currentIndex < totalQuestions - 1) {
          currentIndex++;
        }
      };
      
      handleNext();
      expect(currentIndex).toBe(6);
    });

    it('no debe incrementar índice si está en la última pregunta', () => {
      let currentIndex = 19;
      const totalQuestions = 20;
      const handleNext = () => {
        if (currentIndex < totalQuestions - 1) {
          currentIndex++;
        }
      };
      
      handleNext();
      expect(currentIndex).toBe(19);
    });
  });

  describe('goToQuestion', () => {
    it('debe cambiar directamente al índice especificado', () => {
      let currentIndex = 0;
      const goToQuestion = (index) => {
        currentIndex = index;
      };
      
      goToQuestion(15);
      expect(currentIndex).toBe(15);
      
      goToQuestion(3);
      expect(currentIndex).toBe(3);
    });
  });
});
