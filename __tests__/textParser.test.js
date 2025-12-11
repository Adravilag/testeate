/**
 * Tests unitarios para el parser de texto plano
 */

import { parseTextTest, validateTextTest, generateTemplate } from '../src/utils/textParser';

describe('textParser', () => {
  describe('parseTextTest', () => {
    it('debe parsear correctamente una plantilla básica', () => {
      const text = `# Test de Ejemplo

1. ¿Cuál es la capital de España?
a) Barcelona
b) Madrid
c) Sevilla
d) Valencia

2. ¿En qué año se aprobó la Constitución?
a) 1975
b) 1978
c) 1980
d) 1982

[BOLD_ANSWERS: b, b]`;

      const result = parseTextTest(text);
      
      expect(result.name).toBe('Test de Ejemplo');
      expect(result.questions).toHaveLength(2);
      expect(result.questions[0].correctAnswer).toBe('b');
      expect(result.questions[1].correctAnswer).toBe('b');
    });

    it('debe extraer el nombre del test correctamente', () => {
      const text = `# Mi Test Personalizado

1. Pregunta
a) A
b) B
c) C
d) D

[BOLD_ANSWERS: a]`;

      const result = parseTextTest(text);
      expect(result.name).toBe('Mi Test Personalizado');
    });

    it('debe manejar preguntas sin nombre de test', () => {
      const text = `1. Pregunta
a) A
b) B
c) C
d) D

[BOLD_ANSWERS: c]`;

      const result = parseTextTest(text);
      expect(result.name).toBe('Test importado');
      expect(result.questions[0].correctAnswer).toBe('c');
    });

    it('debe parsear todas las opciones correctamente', () => {
      const text = `1. ¿Pregunta de prueba?
a) Primera opción
b) Segunda opción
c) Tercera opción
d) Cuarta opción

[BOLD_ANSWERS: d]`;

      const result = parseTextTest(text);
      
      expect(result.questions[0].options).toHaveLength(4);
      expect(result.questions[0].options[0].letter).toBe('a');
      expect(result.questions[0].options[0].text).toBe('Primera opción');
      expect(result.questions[0].options[3].letter).toBe('d');
      expect(result.questions[0].options[3].text).toBe('Cuarta opción');
    });

    it('debe asignar respuestas correctas en orden', () => {
      const text = `1. Pregunta 1
a) A
b) B
c) C
d) D

2. Pregunta 2
a) A
b) B
c) C
d) D

3. Pregunta 3
a) A
b) B
c) C
d) D

[BOLD_ANSWERS: a, c, d]`;

      const result = parseTextTest(text);
      
      expect(result.questions[0].correctAnswer).toBe('a');
      expect(result.questions[1].correctAnswer).toBe('c');
      expect(result.questions[2].correctAnswer).toBe('d');
    });

    it('debe manejar mayúsculas en BOLD_ANSWERS', () => {
      const text = `1. Pregunta
a) A
b) B
c) C
d) D

[BOLD_ANSWERS: A, B, C]`;

      const result = parseTextTest(text);
      expect(result.questions[0].correctAnswer).toBe('a');
    });

    it('debe manejar espacios extra en BOLD_ANSWERS', () => {
      const text = `1. Pregunta
a) A
b) B
c) C
d) D

[BOLD_ANSWERS:   a  ,  b  ,   c   ]`;

      const result = parseTextTest(text);
      expect(result.questions[0].correctAnswer).toBe('a');
    });

    it('debe generar IDs únicos para cada pregunta', () => {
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

[BOLD_ANSWERS: a, b]`;

      const result = parseTextTest(text);
      
      expect(result.questions[0].id).toBe('q_1');
      expect(result.questions[1].id).toBe('q_2');
    });

    it('debe incluir metadatos del test', () => {
      const text = `1. P
a) A
b) B
c) C
d) D

[BOLD_ANSWERS: a]`;

      const result = parseTextTest(text);
      
      expect(result.totalQuestions).toBe(1);
      expect(result.source).toBe('text');
      expect(result.createdAt).toBeDefined();
    });
  });

  describe('validateTextTest', () => {
    it('debe validar correctamente una plantilla válida', () => {
      const text = `# Test

1. Pregunta
a) A
b) B
c) C
d) D

[BOLD_ANSWERS: a]`;

      const result = validateTextTest(text);
      
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.questionCount).toBe(1);
    });

    it('debe detectar archivo vacío', () => {
      const result = validateTextTest('');
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('El archivo está vacío');
    });

    it('debe detectar falta de preguntas', () => {
      const text = `# Solo nombre

[BOLD_ANSWERS: a]`;

      const result = validateTextTest(text);
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('No se encontraron preguntas');
    });

    it('debe detectar falta de BOLD_ANSWERS', () => {
      const text = `1. Pregunta
a) A
b) B
c) C
d) D`;

      const result = validateTextTest(text);
      
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('No se encontró [BOLD_ANSWERS: ...] con las respuestas');
    });

    it('debe advertir si faltan respuestas', () => {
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

[BOLD_ANSWERS: a]`;

      const result = validateTextTest(text);
      
      expect(result.warnings.some(w => w.includes('Faltan respuestas'))).toBe(true);
    });

    it('debe advertir si hay más respuestas que preguntas', () => {
      const text = `1. P1
a) A
b) B
c) C
d) D

[BOLD_ANSWERS: a, b, c]`;

      const result = validateTextTest(text);
      
      expect(result.warnings.some(w => w.includes('más respuestas'))).toBe(true);
    });

    it('debe detectar preguntas con pocas opciones', () => {
      const text = `1. Pregunta
a) Solo una opción

[BOLD_ANSWERS: a]`;

      const result = validateTextTest(text);
      
      expect(result.errors.some(e => e.includes('menos de 2 opciones'))).toBe(true);
    });

    it('debe advertir si no hay nombre de test', () => {
      const text = `1. Pregunta
a) A
b) B
c) C
d) D

[BOLD_ANSWERS: a]`;

      const result = validateTextTest(text);
      
      expect(result.warnings.some(w => w.includes('No se encontró nombre'))).toBe(true);
    });

    it('debe contar preguntas y respuestas', () => {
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

[BOLD_ANSWERS: a, b, c]`;

      const result = validateTextTest(text);
      
      expect(result.questionCount).toBe(3);
      expect(result.answersCount).toBe(3);
    });
  });

  describe('generateTemplate', () => {
    it('debe generar una plantilla con el número de preguntas especificado', () => {
      const template = generateTemplate(3);
      
      expect(template).toContain('1.');
      expect(template).toContain('2.');
      expect(template).toContain('3.');
      expect(template).not.toContain('4.');
    });

    it('debe incluir BOLD_ANSWERS', () => {
      const template = generateTemplate(2);
      
      expect(template).toContain('[BOLD_ANSWERS:');
    });

    it('debe generar 4 opciones por pregunta', () => {
      const template = generateTemplate(1);
      
      expect(template).toContain('a)');
      expect(template).toContain('b)');
      expect(template).toContain('c)');
      expect(template).toContain('d)');
    });

    it('debe incluir nombre de test por defecto', () => {
      const template = generateTemplate(1);
      
      expect(template).toContain('# Nombre del Test');
    });

    it('la plantilla generada debe ser válida', () => {
      const template = generateTemplate(5);
      const validation = validateTextTest(template);
      
      expect(validation.valid).toBe(true);
      expect(validation.questionCount).toBe(5);
    });
  });
});
