# 🎮 Gaming Thumbnail Generator (ThumbnailAI)

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Python](https://img.shields.io/badge/Python-3.9+-yellow)
![Next.js](https://img.shields.io/badge/Next.js-14-black)

[Español](#español) | [English](#english)

---

<a name="español"></a>
## 🇪🇸 Español

### Descripción
ThumbnailAI es una herramienta potente y fácil de usar diseñada específicamente para creadores de contenido de gaming. Utiliza inteligencia artificial para procesar capturas de pantalla de juegos, separando automáticamente al personaje del fondo para crear miniaturas profesionales en segundos.

### Características Principales
- **Eliminación de Fondo por IA**: Utiliza el modelo U2Net para un recorte preciso del sujeto.
- **Procesamiento de Fondo**: Aplica desenfoque (blur) y oscurecimiento automático para resaltar al personaje.
- **Editor en Tiempo Real**: Ajusta el tamaño del sujeto, el título, las fuentes y los colores directamente en el navegador.
- **Ajustes Preestablecidos (Presets)**: Cambia el estilo visual con un solo clic.
- **Historial Local**: Guarda tus creaciones recientes para no perder el progreso.
- **Exportación en Alta Calidad**: Descarga el resultado final en formato PNG transparente o completo.

---

<a name="english"></a>
## 🇺🇸 English

### Description
ThumbnailAI is a powerful and easy-to-use tool designed specifically for gaming content creators. It uses AI to process game screenshots, automatically separating the character from the background to create professional thumbnails in seconds.

### Key Features
- **AI Background Removal**: Powered by the U2Net model for precise subject cutouts.
- **Background Processing**: Automatically applies blur and darkening to make the character pop.
- **Real-time Editor**: Adjust subject scale, titles, fonts, and colors directly in your browser.
- **Style Presets**: Change the visual vibe with a single click.
- **Local History**: Keep track of your recent creations without losing progress.
- **High-Quality Export**: Download the final result as a transparent or full PNG.

---

## 🛠️ Tecnologías / Tech Stack

- **Backend**: FastAPI (Python), Rembg (AI), PIL (Pillow).
- **Frontend**: Next.js 16, React 19, Tailwind CSS, Fabric.js (Canvas).
- **Tooling**: Uvicorn, Luciide Icons.

## 📋 Requisitos de Hardware / Hardware Requirements

### GPU & VRAM
- **Recomendado**: Tarjeta gráfica NVIDIA con **2GB VRAM** o más (para aceleración por hardware vía ONNX Runtime).
- **Mínimo**: Puede funcionar solo con CPU y **8GB de RAM**, aunque el procesamiento de imagen será notablemente más lento.
- **Nota**: El modelo `u2net` es ligero, pero requiere una descarga inicial de ~170MB de datos del modelo.

### Software
- **Python 3.9+**
- **Node.js 18+**
- **S.O.**: Windows (soporte nativo para `.bat`), Linux/Mac (vía ejecución manual).

## 📦 Dependencias Principales / Key Dependencies

| Componente | Dependencias Clave |
| :--- | :--- |
| **Backend** | `fastapi`, `rembg` (U2Net), `pillow`, `onnxruntime` |
| **Frontend** | `next.js`, `react`, `fabric` (para el lienzo interactivo) |

## 🌟 Mejores Prácticas / Best Practices

### Para Miniaturas Profesionales:
1.  **Calidad de Imagen**: Sube capturas de pantalla con resolución mínima de **1080p**. Evita imágenes pixeladas o con mucho ruido digital.
2.  **Encuadre del Sujeto**: Asegúrate de que el personaje principal esté bien definido y no se mezcle cromáticamente con el fondo para que la IA haga un recorte perfecto.
3.  **Iluminación**: Las imágenes con buen contraste entre el sujeto y el fondo facilitan el trabajo de las herramientas de eliminación de fondo.
4.  **Títulos**: Usa textos cortos y de alto impacto. Los colores vibrantes (amarillo, rojo, cian) con bordes (stroke) negros suelen funcionar mejor en YouTube.

## 📂 Estructura del Proyecto / Project Structure

```text
web-thumbails/
├── backend/            # FastAPI Server (Python)
├── frontend/           # Next.js Application (React)
├── start.bat           # Automatización de inicio (Windows)
└── .gitignore          # Configuración de Git unificada
```

## 🚀 Instalación y Uso / Installation & Usage

### Requisitos / Requirements
- Python 3.9+
- Node.js 18+
- Windows (para usar el `start.bat`)

### Inicio Rápido / Quick Start (Windows)
Simplemente ejecuta el archivo `start.bat` en la raíz del proyecto. Este script:
1. Instalará las dependencias de Python.
2. Instalará las dependencias de Node.js.
3. Lanzará el Backend en `http://localhost:8000`.
4. Lanzará el Frontend en `http://localhost:3000`.

### Manual (Linux/Mac)
1. **Backend**:
   ```bash
   cd backend
   pip install -r requirements.txt
   python main.py
   ```
2. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## 📝 Notas / Notes
- La primera vez que lo uses, el backend descargará el modelo de IA (U2Net), lo cual puede tardar un poco dependiendo de tu conexión.
- / The first time you use it, the backend will download the AI model (U2Net), which may take a few moments depending on your connection.

---
Creado por **Jesuc** 🎮
