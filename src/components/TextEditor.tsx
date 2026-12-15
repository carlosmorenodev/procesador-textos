import React, { useState } from 'react';

import {
    useEditor,
    useEditorState,
    EditorContent,
    Extension,
} from '@tiptap/react';

import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import { FontFamily } from '@tiptap/extension-font-family';
import { TextStyle } from '@tiptap/extension-text-style';
import { BubbleMenu } from '@tiptap/react/menus';

import { exportToPDF } from '../utils/exportPdf';

import {
    saveDocument,
    saveDocumentAs,
    openDocument,
    type FileHandle,
} from '../utils/documentFiles';

import {
    AlignLeft,
    AlignCenter,
    AlignRight,
    AlignJustify,
    Bold,
    Italic,
    List,
    ListOrdered,
    FilePlusCorner,
    FolderOpen,
    SaveCheck,
    SavePlus,
    FileDown

} from 'lucide-react';

import './TextEditor.css';


// ========================================
// EXTENSIÓN PERSONALIZADA: TAMAÑO DE FUENTE
// ========================================

const FontSize = Extension.create({
    name: 'fontSize',

    addGlobalAttributes() {
        return [
            {
                types: ['textStyle'],

                attributes: {
                    fontSize: {
                        default: null,

                        parseHTML: element =>
                            element.style.fontSize.replace('px', ''),

                        renderHTML: attributes => {
                            if (!attributes.fontSize) {
                                return {};
                            }

                            return {
                                style: `font-size: ${attributes.fontSize}px`,
                            };
                        },
                    },
                },
            },
        ];
    },

    addCommands() {
        return {
            setFontSize:
                (fontSize: string) =>
                    ({ chain }: { chain: any }) => {
                        return chain()
                            .setMark('textStyle', { fontSize })
                            .run();
                    },

            unsetFontSize:
                () =>
                    ({ chain }: { chain: any }) => {
                        return chain()
                            .setMark('textStyle', { fontSize: null })
                            .removeEmptyTextStyle()
                            .run();
                    },
        } as any;
    },
});


// ========================================
// COMPONENTE PRINCIPAL
// ========================================

const TextEditor: React.FC = () => {

    // Nombre del documento
    const [documentTitle, setDocumentTitle] = useState(
        'Documento sin título'
    );

    // Referencia al archivo actual
    const [currentFileHandle, setCurrentFileHandle] =
        useState<FileHandle | undefined>(undefined);


    // ========================================
    // CONFIGURACIÓN DEL EDITOR
    // ========================================

    const editor = useEditor({

        extensions: [
            StarterKit,
            TextStyle,
            FontFamily,
            FontSize,

            TextAlign.configure({
                types: ['heading', 'paragraph'],
            }),
        ],

        content: `
            <p style="text-align: justify;">
                ¡Hola! Prueba seleccionando texto y cambiando el tamaño de fuente o la tipografía.
            </p>
        `,
    });


    // ========================================
    // ESTADO REACTIVO DEL EDITOR
    // ========================================

    const editorState = useEditorState({
        editor,

        selector: ({ editor }) => ({

            isBold: editor?.isActive('bold') ?? false,

            isItalic: editor?.isActive('italic') ?? false,

            isLeft:
                editor?.isActive('paragraph', { textAlign: 'left' }) ??
                editor?.isActive('heading', { textAlign: 'left' }) ??
                false,

            isCenter:
                editor?.isActive('paragraph', { textAlign: 'center' }) ??
                editor?.isActive('heading', { textAlign: 'center' }) ??
                false,

            isRight:
                editor?.isActive('paragraph', { textAlign: 'right' }) ??
                editor?.isActive('heading', { textAlign: 'right' }) ??
                false,

            isJustify:
                editor?.isActive('paragraph', { textAlign: 'justify' }) ??
                editor?.isActive('heading', { textAlign: 'justify' }) ??
                false,

            isBulletList: editor?.isActive('bulletList') ?? false,

            isOrderedList: editor?.isActive('orderedList') ?? false,

        }),
    });


    // ========================================
    // GUARDAR DOCUMENTO
    // ========================================

    const handleSave = async () => {

        if (!editor) return;

        try {

            const handle = await saveDocument(
                {
                    title: documentTitle,
                    version: 1,
                    content: editor.getJSON(),
                    updatedAt: new Date().toISOString(),
                },
                currentFileHandle
            );

            setCurrentFileHandle(handle);

            alert('Documento guardado correctamente');

        } catch (error) {

            if (
                error instanceof Error &&
                error.name === 'AbortError'
            ) {
                return;
            }

            console.error('Error al guardar:', error);

            alert('No se pudo guardar el documento');
        }
    };


    // ========================================
    // ABRIR DOCUMENTO
    // ========================================

    const handleOpen = async () => {

        try {

            const result = await openDocument();

            editor?.commands.setContent(result.document.content);

            setDocumentTitle(result.document.title);

            setCurrentFileHandle(result.handle);

            alert('Documento abierto correctamente');

        } catch (error) {

            if (
                error instanceof Error &&
                error.name === 'AbortError'
            ) {
                return;
            }

            console.error('Error al abrir:', error);

            alert('No se pudo abrir el documento');
        }
    };


    // ========================================
    // GUARDAR COMO
    // ========================================

    const handleSaveAs = async () => {

        if (!editor) return;

        try {

            const document = {
                title: documentTitle,
                version: 1,
                content: editor.getJSON(),
                updatedAt: new Date().toISOString(),
            };

            const newFileHandle = await saveDocumentAs(document);

            setCurrentFileHandle(newFileHandle);

            alert('Documento guardado correctamente con un nuevo nombre.');

        } catch (error) {

            if (
                error instanceof Error &&
                error.name === 'AbortError'
            ) {
                return;
            }

            console.error('Error al guardar el documento:', error);

            alert('No se pudo guardar el documento.');
        }
    };


    // ========================================
    // NUEVO DOCUMENTO
    // ========================================

    const handleNewDocument = () => {

        if (!editor) return;

        const hasContent = editor.getText().trim().length > 0;

        if (hasContent) {

            const confirmNew = window.confirm(
                '¿Quieres crear un documento nuevo? Los cambios que no hayas guardado se perderán.'
            );

            if (!confirmNew) return;
        }

        editor.commands.clearContent();

        setDocumentTitle('Documento sin título');

        setCurrentFileHandle(undefined);
    };


    // ========================================
    // EXPORTAR PDF
    // ========================================

    const handleExportPDF = async () => {

        if (!editor) return;

        try {

            const editorElement = editor.view.dom as HTMLElement;

            await exportToPDF(editorElement, documentTitle);

        } catch (error) {

            console.error('Error al exportar el PDF:', error);

            alert('No se pudo exportar el documento a PDF.');
        }
    };


    // Esperar a que el editor esté disponible
    if (!editor) {
        return null;
    }


    // ========================================
    // INTERFAZ
    // ========================================

    return (

        <div className="editor-container">


            {/* ========================================
                BARRA DE ARCHIVOS
            ======================================== */}

            <div className="file-toolbar">

                <input
                    type="text"
                    value={documentTitle}
                    onChange={(e) =>
                        setDocumentTitle(e.target.value)
                    }
                    aria-label="Nombre del documento"
                    placeholder="Nombre del documento"
                />

                <button
                    type="button"
                    onClick={handleNewDocument}
                >
                    <FilePlusCorner />
                    Nuevo
                </button>

                <button
                    type="button"
                    onClick={handleOpen}
                >
                    <FolderOpen />
                    Abrir
                </button>

                <button
                    type="button"
                    onClick={handleSave}
                >
                    <SaveCheck />
                    Guardar
                </button>

                <button
                    type="button"
                    onClick={handleSaveAs}
                >
                    <SavePlus />
                    Guardar como...
                </button>

                <button
                    type="button"
                    onClick={handleExportPDF}
                >
                    <FileDown />
                    Exportar PDF
                </button>

            </div>


            {/* ========================================
                BARRA DE FORMATO
            ======================================== */}

            <div className="toolbar">


                {/* SELECTOR DE FUENTE */}

                <select
                    onChange={(e) => {

                        if (e.target.value === '') {

                            editor.chain()
                                .focus()
                                .unsetFontFamily()
                                .run();

                        } else {

                            editor.chain()
                                .focus()
                                .setFontFamily(e.target.value)
                                .run();
                        }

                    }}
                    className="toolbar-select"
                    defaultValue=""
                >

                    <option value="">Fuente por defecto</option>

                    <option value="Inter, sans-serif">Inter</option>

                    <option value="Georgia, serif">Georgia</option>

                    <option value="Monospace">Monoespaciada</option>

                </select>


                {/* SELECTOR DE TAMAÑO */}

                <select
                    onChange={(e) => {

                        const size = e.target.value;

                        if (size === '') {

                            editor.chain()
                                .focus()
                                .unsetFontSize()
                                .run();

                        } else {

                            editor.chain()
                                .focus()
                                .setFontSize(size)
                                .run();
                        }

                    }}
                    className="toolbar-select"
                    defaultValue=""
                >

                    <option value="">Tamaño normal</option>

                    <option value="12">12 px</option>

                    <option value="16">16 px</option>

                    <option value="20">20 px</option>

                    <option value="24">24 px</option>

                    <option value="32">32 px</option>

                    <option value="36">36 px</option>

                </select>


                <div className="toolbar-divider" />


                {/* NEGRITA */}

                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().toggleBold().run()
                    }
                    className={editorState?.isBold ? 'is-active' : ''}
                >
                    <Bold size={14} />
                </button>


                {/* CURSIVA */}

                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().toggleItalic().run()
                    }
                    className={editorState?.isItalic ? 'is-active' : ''}
                >
                    <Italic size={14} />
                </button>


                <div className="toolbar-divider" />


                {/* ALINEACIONES */}

                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().setTextAlign('left').run()
                    }
                    className={editorState?.isLeft ? 'is-active' : ''}
                >
                    <AlignLeft size={14} />
                </button>

                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().setTextAlign('center').run()
                    }
                    className={editorState?.isCenter ? 'is-active' : ''}
                >
                    <AlignCenter size={14} />
                </button>

                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().setTextAlign('right').run()
                    }
                    className={editorState?.isRight ? 'is-active' : ''}
                >
                    <AlignRight size={14} />
                </button>

                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().setTextAlign('justify').run()
                    }
                    className={editorState?.isJustify ? 'is-active' : ''}
                >
                    <AlignJustify size={14} />
                </button>


                <div className="toolbar-divider" />


                {/* LISTAS */}

                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().toggleBulletList().run()
                    }
                    className={editorState?.isBulletList ? 'is-active' : ''}
                >
                    <List size={14} />
                </button>

                <button
                    type="button"
                    onClick={() =>
                        editor.chain().focus().toggleOrderedList().run()
                    }
                    className={editorState?.isOrderedList ? 'is-active' : ''}
                >
                    <ListOrdered size={14} />
                </button>

            </div>


            {/* ========================================
                MENÚ FLOTANTE
            ======================================== */}

            <BubbleMenu editor={editor}>

                <div className="bubble-menu">

                    <button
                        type="button"
                        onClick={() =>
                            editor.chain().focus().toggleBold().run()
                        }
                        className={editorState?.isBold ? 'is-active' : ''}
                    >
                        <Bold size={14} />
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            editor.chain().focus().toggleItalic().run()
                        }
                        className={editorState?.isItalic ? 'is-active' : ''}
                    >
                        <Italic size={14} />
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            editor.chain().focus().setTextAlign('left').run()
                        }
                        className={editorState?.isLeft ? 'is-active' : ''}
                    >
                        <AlignLeft size={14} />
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            editor.chain().focus().setTextAlign('center').run()
                        }
                        className={editorState?.isCenter ? 'is-active' : ''}
                    >
                        <AlignCenter size={14} />
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            editor.chain().focus().setTextAlign('right').run()
                        }
                        className={editorState?.isRight ? 'is-active' : ''}
                    >
                        <AlignRight size={14} />
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            editor.chain().focus().setTextAlign('justify').run()
                        }
                        className={editorState?.isJustify ? 'is-active' : ''}
                    >
                        <AlignJustify size={14} />
                    </button>

                </div>

            </BubbleMenu>


            {/* ========================================
                ÁREA EDITABLE
            ======================================== */}

            <EditorContent
                editor={editor}
                className="editor-content"
            />

        </div>
    );
};

export default TextEditor;
