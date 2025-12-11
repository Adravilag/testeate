# Testeate 📚

Aplicación móvil para realizar tests de oposiciones. Importa tus PDFs/textos con preguntas y respuestas, configura las respuestas correctas y practica para tus exámenes.

## Características ✨

- **Importar tests**: Añade tests desde archivos de texto o pegando el contenido manualmente
- **Reconocimiento automático**: Detecta automáticamente preguntas (1. 2. 3.) y opciones (a. b. c. d.)
- **Configurar respuestas**: Define cuál es la respuesta correcta para cada pregunta
- **Modo Práctica**: Ve la respuesta correcta después de cada pregunta
- **Modo Examen**: Responde todas las preguntas y ve los resultados al final
- **Estadísticas**: Guarda tu historial y mejora tu rendimiento
- **Compartir resultados**: Comparte tus logros con amigos

## Formato de preguntas esperado 📝

```
1. ¿Cuál es la capital de España?
a) Barcelona
b) Madrid
c) Sevilla
d) Valencia

2. ¿En qué año se aprobó la Constitución Española?
a) 1975
b) 1976
c) 1978
d) 1980

3. El artículo 1 de la Constitución establece que España es un Estado...
a. Social y democrático de Derecho
b. Federal
c. Unitario
d. Confederal
```

## Instalación 🚀

### Requisitos previos
- Node.js (versión 18 o superior)
- npm o yarn
- Expo Go app instalada en tu móvil (disponible en App Store / Play Store)

### Pasos

1. **Instalar dependencias**:
```bash
cd opositast
npm install
```

2. **Iniciar el proyecto**:
```bash
npx expo start
```

3. **Ejecutar en tu dispositivo**:
   - Abre la app **Expo Go** en tu móvil
   - Escanea el código QR que aparece en la terminal
   - ¡Listo!

## Uso de la aplicación 📱

### 1. Añadir un test
- Pulsa el botón **+** en la pantalla principal
- Selecciona un archivo .txt o pega el texto del test manualmente
- La app detectará automáticamente las preguntas y opciones
- Guarda el test

### 2. Configurar respuestas correctas
- Abre el test recién creado
- La app te pedirá configurar las respuestas
- Navega por las preguntas y selecciona la respuesta correcta de cada una
- Guarda la configuración

### 3. Realizar el test
- **Modo Práctica**: Ideal para aprender. Ves feedback inmediato.
- **Modo Examen**: Simula un examen real. Resultados al final.

### 4. Ver resultados
- Puntuación total
- Desglose de aciertos/errores
- Tiempo empleado
- Opción de compartir o repetir

## Estructura del proyecto 📁

```
opositast/
├── App.js                 # Navegación principal
├── src/
│   ├── screens/
│   │   ├── HomeScreen.js          # Lista de tests
│   │   ├── AddTestScreen.js       # Añadir nuevo test
│   │   ├── ConfigureAnswersScreen.js  # Configurar respuestas
│   │   ├── TestDetailsScreen.js   # Detalles del test
│   │   ├── TakeTestScreen.js      # Realizar test
│   │   └── ResultsScreen.js       # Resultados
│   └── utils/
│       ├── pdfParser.js   # Parser de texto/PDF
│       └── storage.js     # Almacenamiento local
├── assets/                # Iconos y splash
├── package.json
└── app.json              # Configuración de Expo
```

## Tecnologías utilizadas 🛠️

- **React Native** con **Expo**
- **React Navigation** para navegación
- **AsyncStorage** para almacenamiento local
- **Expo Document Picker** para seleccionar archivos

## Próximas funcionalidades 🔜

- [ ] Soporte completo para PDFs
- [ ] Temporizador para modo examen
- [ ] Categorías y etiquetas para tests
- [ ] Sincronización en la nube
- [ ] Modo oscuro
- [ ] Estadísticas avanzadas

## Licencia 📄

MIT License - Libre para uso personal y educativo.

---

¡Buena suerte en tus oposiciones! 💪📖
