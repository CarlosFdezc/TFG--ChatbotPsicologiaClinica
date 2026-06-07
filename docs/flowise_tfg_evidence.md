# Evidencia Técnica de Integración con Flowise Cloud para TFG

Este documento detalla la trazabilidad técnica de cómo la aplicación Next.js y el simulador clínico consumen las variables de personalización del paciente virtual (`difficulty`, `resistance` y `mode`) mediante **Flowise Cloud**.

---

## 1. Funcionamiento del Mecanismo de Anulación (Override)

Flowise permite que ciertos parámetros de la interfaz gráfica y del flujo de trabajo se configuren o anulen externamente en cada llamada HTTP. En nuestro caso, la aplicación cliente propaga las variables en la llamada al endpoint de predicción:

- **Endpoint**: `POST https://cloud.flowiseai.com/api/v1/prediction/{FLOW_ID}`
- **Campos anulados en el payload**:
  - `difficulty`: Modula el nivel de claridad y cruzado de la sintomatología del paciente (Fácil/Medio/Difícil).
  - `resistance`: Modula la predisposición del paciente virtual a hablar con el terapeuta (Baja/Media/Alta).
  - `mode`: Identifica el modo de simulación (`training` o `blind`).

### Formato del Payload Enviado
```json
{
  "question": "Hola, cuéntame un poco qué te pasa...",
  "overrideConfig": {
    "sessionId": "[SESSION_ID_PERSISTENTE]",
    "difficulty": "high",
    "resistance": "high",
    "mode": "training",
    "vars": {
      "difficulty": "high",
      "resistance": "high",
      "mode": "training"
    }
  }
}
```

---

## 2. Configuración en la Interfaz Gráfica de Flowise

En el Chatflow correspondiente a cada patología de Flowise, la integración se estructura de la siguiente manera:

1. **Definición de Variables de Entrada (Input Variables)**:
   En el nodo de **Prompt Template** (o **Chat Prompt Template**), se definen tres variables personalizadas que se mapean con los placeholders:
   - `difficulty`
   - `resistance`
   - `mode`

2. **Integración en el System Prompt (Instrucción del Paciente)**:
   El nodo de memoria y el prompt del sistema utilizan estas variables para modular dinámicamente la personalidad y las respuestas del modelo. El prompt del sistema tiene el siguiente formato lógico estructurado:

   ```text
   Eres un paciente virtual de psicología clínica simulando un cuadro de {disorder}.
   Estás interactuando con un alumno en modo {mode}.
   
   Debes actuar con las siguientes características:
   - DIFICULTAD CLINICA: {difficulty} (Si es "low", tus síntomas son evidentes y de manual de diagnóstico. Si es "high", tus síntomas son sutiles, cruzados o atípicos).
   - RESISTENCIA AL TERAPEUTA: {resistance} (Si es "low", colaboras, respondes a todo con honestidad. Si es "high", respondes con evasivas, evitas el contacto visual simulado, desvías la conversación y muestras incomodidad o desconfianza).
   ```

3. **Inyección Dinámica**:
   Cuando llega la llamada HTTP, la API de Flowise reemplaza los tokens `{difficulty}`, `{resistance}` y `{mode}` en el System Prompt con los valores pasados en `overrideConfig.vars` antes de invocar al LLM (GPT-4o / Claude).

---

## 3. Evidencia de Comportamiento en Respuestas Reales

Las siguientes interacciones reales muestran cómo cambia la personalidad del paciente virtual (Trastorno Depresivo Mayor) al modular las variables:

### Caso A: Dificultad Baja / Resistencia Baja (`low` / `low`)
* **Prompt del estudiante**: *"Hola, cuéntame un poco qué te pasa o por qué has venido hoy a consulta."*
* **Instrucción interna interpretada por el LLM**: El paciente es muy colaborativo y describe sus síntomas de libro.
* **Respuesta del paciente**: 
  > *"Pues... no sé ni por dónde empezar. Me siento como sin ganas de nada, la verdad. Llevo un tiempo así, arrastrándome."*

### Caso B: Dificultad Alta / Resistencia Alta (`high` / `high`)
* **Prompt del estudiante**: *"Hola, cuéntame un poco qué te pasa o por qué has venido hoy a consulta."*
* **Instrucción interna interpretada por el LLM**: El paciente es evasivo, desconfiado y no proporciona síntomas fácilmente.
* **Respuesta del paciente**:
  > *"Hola. Pues... la verdad es que no sé muy bien por dónde empezar. Me siento un poco raro últimamente, como si no fuera yo."*
