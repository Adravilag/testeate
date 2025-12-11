/**
 * Tests unitarios para el parser de PDF
 */

import { parseTextContent, validateTestFormat } from '../src/utils/pdfParser';

describe('pdfParser', () => {
  describe('parseTextContent', () => {
    it('debe parsear preguntas con formato estándar', () => {
      const text = `1. ¿Cuál es la respuesta correcta?
a) Opción A
b) Opción B
c) Opción C
d) Opción D

2. Segunda pregunta
a) A
b) B
c) C
d) D`;

      const questions = parseTextContent(text);
      
      expect(questions).toHaveLength(2);
      expect(questions[0].number).toBe(1);
      expect(questions[1].number).toBe(2);
    });

    it('debe extraer el texto de la pregunta correctamente', () => {
      const text = `1. Esta es una pregunta de prueba
a) A
b) B
c) C
d) D`;

      const questions = parseTextContent(text);
      
      expect(questions[0].text).toBe('Esta es una pregunta de prueba');
    });

    it('debe extraer todas las opciones', () => {
      const text = `1. Pregunta
a) Primera
b) Segunda
c) Tercera
d) Cuarta`;

      const questions = parseTextContent(text);
      
      expect(questions[0].options).toHaveLength(4);
    });

    it('debe detectar respuestas de BOLD_ANSWERS', () => {
      const text = `1. Pregunta
a) A
b) B
c) C
d) D

[BOLD_ANSWERS: c]`;

      const questions = parseTextContent(text);
      
      expect(questions[0].correctAnswer).toBe('c');
    });

    it('debe manejar múltiples respuestas en BOLD_ANSWERS', () => {
      const text = `1. P1
a) A
b) B
c) C
d) D

2. P2
a) A
b) B
c) C
d) D

3. P3
a) A
b) B
c) C
d) D

[BOLD_ANSWERS: a, b, d]`;

      const questions = parseTextContent(text);
      
      expect(questions[0].correctAnswer).toBe('a');
      expect(questions[1].correctAnswer).toBe('b');
      expect(questions[2].correctAnswer).toBe('d');
    });

    it('debe manejar preguntas con texto largo', () => {
      const text = `1. Esta es una pregunta muy larga que ocupa varias palabras y tiene mucho contenido para verificar que el parser maneja bien textos extensos
a) A
b) B
c) C
d) D`;

      const questions = parseTextContent(text);
      
      expect(questions[0].text).toContain('Esta es una pregunta muy larga');
    });

    it('debe generar IDs únicos', () => {
      const text = `1. P1
a) A
b) B
c) C
d) D

2. P2
a) A
b) B
c) C
d) D`;

      const questions = parseTextContent(text);
      
      expect(questions[0].id).not.toBe(questions[1].id);
    });
  });

  describe('validateTestFormat', () => {
    it('debe validar un formato correcto', () => {
      const questions = [
        {
          id: '1',
          number: 1,
          text: 'Pregunta',
          options: [
            { letter: 'a', text: 'A' },
            { letter: 'b', text: 'B' },
            { letter: 'c', text: 'C' },
            { letter: 'd', text: 'D' }
          ],
          correctAnswer: 'a'
        }
      ];

      const result = validateTestFormat(questions);
      
      expect(result.valid).toBe(true);
    });

    it('debe rechazar array vacío', () => {
      const result = validateTestFormat([]);
      
      expect(result.valid).toBe(false);
    });

    it('debe rechazar preguntas sin opciones', () => {
      const questions = [
        {
          id: '1',
          number: 1,
          text: 'Pregunta',
          options: [],
          correctAnswer: 'a'
        }
      ];

      const result = validateTestFormat(questions);
      
      expect(result.valid).toBe(false);
    });

    it('debe rechazar preguntas sin texto', () => {
      const questions = [
        {
          id: '1',
          number: 1,
          text: '',
          options: [
            { letter: 'a', text: 'A' },
            { letter: 'b', text: 'B' }
          ],
          correctAnswer: 'a'
        }
      ];

      const result = validateTestFormat(questions);
      
      expect(result.valid).toBe(false);
    });
  });
});
