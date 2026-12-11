
import type { JSONContent } from '@tiptap/core';

export interface TextDocument {
  title: string;
  version: number;
  content: JSONContent;
  updatedAt: string;
}

// Tipos para la API de archivos del navegador
export interface FileHandle {
  getFile(): Promise<File>;
  createWritable(): Promise<{
    write(data: string): Promise<void>;
    close(): Promise<void>;
  }>;
}

interface WindowWithFileSystem extends Window {
  showOpenFilePicker?: (options?: object) => Promise<FileHandle[]>;
  showSaveFilePicker?: (options?: object) => Promise<FileHandle>;
}

// Abrir documento
export async function openDocument(): Promise<{
  document: TextDocument;
  handle: FileHandle;
}> {
  const browserWindow = window as WindowWithFileSystem;

  if (!browserWindow.showOpenFilePicker) {
    throw new Error('Tu navegador no admite esta función');
  }

  const [handle] = await browserWindow.showOpenFilePicker({
    types: [
      {
        description: 'Documentos JSON',
        accept: {
          'application/json': ['.json'],
        },
      },
    ],
  });

  const file = await handle.getFile();
  const text = await file.text();
  const result = JSON.parse(text);

  if (
    !result.title ||
    !result.content ||
    result.content.type !== 'doc' ||
    !Array.isArray(result.content.content)
  ) {
    throw new Error('Documento no válido');
  }

  return {
    document: {
      title: result.title,
      version: result.version ?? 1,
      content: result.content,
      updatedAt: result.updatedAt ?? new Date().toISOString(),
    },
    handle,
  };
}

// Guardar documento
export async function saveDocument(
  document: TextDocument,
  handle?: FileHandle
): Promise<FileHandle> {
  const browserWindow = window as WindowWithFileSystem;

  let fileHandle = handle;

  // Si no existe un archivo asociado, elegimos dónde guardarlo
  if (!fileHandle) {
    if (!browserWindow.showSaveFilePicker) {
      throw new Error('Tu navegador no admite esta función');
    }

    fileHandle = await browserWindow.showSaveFilePicker({
      suggestedName: `${document.title}.json`,
      types: [
        {
          description: 'Documentos JSON',
          accept: {
            'application/json': ['.json'],
          },
        },
      ],
    });
  }

  const writable = await fileHandle.createWritable();

  await writable.write(
    JSON.stringify(document, null, 2)
  );

  await writable.close();

  return fileHandle;
}


// Guardar como: crea un archivo nuevo
export async function saveDocumentAs(
  document: TextDocument
): Promise<FileHandle> {
  const browserWindow = window as WindowWithFileSystem;

  if (!browserWindow.showSaveFilePicker) {
    throw new Error('Tu navegador no admite esta función');
  }

  const fileHandle = await browserWindow.showSaveFilePicker({
    suggestedName: `${document.title}.json`,
    types: [
      {
        description: 'Documentos JSON',
        accept: {
          'application/json': ['.json'],
        },
      },
    ],
  });

  const writable = await fileHandle.createWritable();

  await writable.write(JSON.stringify(document, null, 2));
  await writable.close();

  return fileHandle;
}