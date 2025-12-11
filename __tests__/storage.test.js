/**
 * Tests unitarios para el storage
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  saveTest,
  getTests,
  getTestById,
  deleteTest,
  saveResult,
  getResults,
  getProgressStats
} from '../src/utils/storage';

// Mock de AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

describe('storage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('saveTest', () => {
    it('debe guardar un test correctamente', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);
      AsyncStorage.setItem.mockResolvedValue();

      const test = {
        name: 'Test de prueba',
        questions: [{ id: '1', text: 'Pregunta' }]
      };

      const savedTest = await saveTest(test);

      expect(savedTest.id).toBeDefined();
      expect(savedTest.name).toBe('Test de prueba');
      expect(AsyncStorage.setItem).toHaveBeenCalled();
    });

    it('debe añadir fecha de creación', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);
      AsyncStorage.setItem.mockResolvedValue();

      const test = { name: 'Test', questions: [] };
      const savedTest = await saveTest(test);

      expect(savedTest.createdAt).toBeDefined();
    });
  });

  describe('getTests', () => {
    it('debe retornar array vacío si no hay tests', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);

      const tests = await getTests();

      expect(tests).toEqual([]);
    });

    it('debe retornar tests guardados', async () => {
      const mockTests = [
        { id: '1', name: 'Test 1' },
        { id: '2', name: 'Test 2' }
      ];
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockTests));

      const tests = await getTests();

      expect(tests).toHaveLength(2);
      expect(tests[0].name).toBe('Test 1');
    });
  });

  describe('getTestById', () => {
    it('debe encontrar un test por ID', async () => {
      const mockTests = [
        { id: '1', name: 'Test 1' },
        { id: '2', name: 'Test 2' }
      ];
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockTests));

      const test = await getTestById('2');

      expect(test.name).toBe('Test 2');
    });

    it('debe retornar null si no encuentra el test', async () => {
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify([]));

      const test = await getTestById('no-existe');

      expect(test).toBeNull();
    });
  });

  describe('deleteTest', () => {
    it('debe eliminar un test', async () => {
      const mockTests = [
        { id: '1', name: 'Test 1' },
        { id: '2', name: 'Test 2' }
      ];
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockTests));
      AsyncStorage.setItem.mockResolvedValue();

      await deleteTest('1');

      expect(AsyncStorage.setItem).toHaveBeenCalled();
      const savedData = JSON.parse(AsyncStorage.setItem.mock.calls[0][1]);
      expect(savedData).toHaveLength(1);
      expect(savedData[0].id).toBe('2');
    });
  });

  describe('saveResult', () => {
    it('debe guardar un resultado', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);
      AsyncStorage.setItem.mockResolvedValue();

      const result = {
        testId: '1',
        score: 80,
        correct: 8,
        incorrect: 2
      };

      await saveResult(result);

      expect(AsyncStorage.setItem).toHaveBeenCalled();
    });

    it('debe añadir fecha al resultado', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);
      AsyncStorage.setItem.mockResolvedValue();

      await saveResult({ testId: '1', score: 100 });

      const savedData = JSON.parse(AsyncStorage.setItem.mock.calls[0][1]);
      expect(savedData[0].date).toBeDefined();
    });
  });

  describe('getResults', () => {
    it('debe retornar array vacío si no hay resultados', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);

      const results = await getResults();

      expect(results).toEqual([]);
    });

    it('debe retornar resultados ordenados por fecha', async () => {
      const mockResults = [
        { id: '1', date: '2025-01-01' },
        { id: '2', date: '2025-01-03' },
        { id: '3', date: '2025-01-02' }
      ];
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockResults));

      const results = await getResults();

      expect(results[0].id).toBe('2');
      expect(results[2].id).toBe('1');
    });
  });

  describe('getProgressStats', () => {
    it('debe calcular estadísticas correctamente', async () => {
      const today = new Date().toISOString().split('T')[0];
      const mockResults = [
        { 
          date: today + 'T10:00:00',
          correctAnswers: 8,
          totalQuestions: 10,
          duration: 300
        },
        { 
          date: today + 'T11:00:00',
          correctAnswers: 9,
          totalQuestions: 10,
          duration: 250
        }
      ];
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockResults));

      const stats = await getProgressStats();

      expect(stats.today.testsCompleted).toBe(2);
      expect(stats.today.totalQuestions).toBe(20);
      expect(stats.today.correctAnswers).toBe(17);
    });

    it('debe retornar ceros si no hay resultados', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);

      const stats = await getProgressStats();

      expect(stats.today.testsCompleted).toBe(0);
      expect(stats.allTime.testsCompleted).toBe(0);
    });
  });
});
