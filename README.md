# Procesador de Textos

![Procesador de textos](./public/procesador-textos.png)

Procesador de textos web desarrollado con **React**, **TypeScript**, **Vite** y **Tiptap**. Permite redactar y dar formato a documentos de texto enriquecido, guardarlos y abrirlos en formato `.json` desde el equipo local, consultar estadísticas en tiempo real y exportarlos a PDF en formato A4.

## Características

- **Gestión de archivos locales (`.json`)**:
  - Crear un documento nuevo (con confirmación si hay contenido sin guardar).
  - Abrir, guardar y usar **Guardar como...** mediante la API *File System Access* del navegador (`showOpenFilePicker` / `showSaveFilePicker`).
  - Título de documento editable.
- **Formato de texto enriquecido**:
  - Selector de tipografía (*Inter*, *Georgia*, *Monoespaciada* o por defecto).
  - Selector de tamaño de fuente (`12 px`, `16 px`, `20 px`, `24 px`, `32 px`, `36 px`).
  - Estilos de texto: **negrita** y *cursiva*.
  - Alineación de párrafos y encabezados: izquierda, centrada, derecha y justificada.
  - Listas con viñetas y listas numeradas.
  - Menú flotante contextual (`BubbleMenu`) al seleccionar texto.
- **Exportación a PDF**:
  - Generación y descarga automática de documentos paginados en formato **A4** con `html2canvas` y `jsPDF`.
- **Contadores en tiempo real**:
  - Barra de estado con conteo de **palabras** y **caracteres**.

## Tecnologías utilizadas

- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Tiptap](https://tiptap.dev/) (`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-text-align`, `@tiptap/extension-font-family`, `@tiptap/extension-text-style`)
- [Lucide React](https://lucide.dev/)
- [jsPDF](https://github.com/parallax/jsPDF) & [html2canvas](https://html2canvas.hertzen.com/)

## Estructura del proyecto

```text
src/
├── components/
│   ├── Contact.tsx          # Información y enlaces de contacto
│   ├── TextEditor.tsx       # Editor principal, barras de herramientas y contadores
│   └── TextEditor.css       # Estilos del editor y diseño responsive
├── utils/
│   ├── documentFiles.ts     # Lectura y escritura de documentos .json locales
│   └── exportPdf.ts         # Paginación A4 y exportación a PDF
├── App.tsx
└── main.tsx
```

## Requisitos e instalación

> **Nota sobre compatibilidad:** Las funciones de abrir y guardar archivos locales utilizan `showOpenFilePicker` y `showSaveFilePicker`, disponibles principalmente en navegadores basados en Chromium (Chrome, Edge, Opera) en contextos seguros (`localhost` o `HTTPS`).

1. Clona el repositorio:

```bash
git clone https://github.com/carlosmorenodev/procesador-textos.git
cd procesador-textos
```

2. Instala las dependencias:

```bash
npm install
```

3. Inicia el servidor de desarrollo:

```bash
npm run dev
```

## Scripts disponibles

- `npm run dev` — Inicia el servidor de desarrollo con Vite.
- `npm run build` — Compila TypeScript (`tsc -b`) y genera el bundle de producción en `dist/`.
- `npm run lint` — Ejecuta ESLint sobre el proyecto.
- `npm run preview` — Previsualiza localmente el build de producción.

## Contacto

- **Email:** [carlosmorenomartindev@gmail.com](mailto:carlosmorenomartindev@gmail.com)
- **GitHub:** [https://github.com/carlosmorenodev](https://github.com/carlosmorenodev)
- **Portfolio:** [https://carlosmorenodev.vercel.app/](https://carlosmorenodev.vercel.app/)
- **LinkedIn:** [https://www.linkedin.com/in/carlosmorenomartindev/](https://www.linkedin.com/in/carlosmorenomartindev/)
