
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export async function exportToPDF(
    editorElement: HTMLElement,
    documentTitle: string
): Promise<void> {

    // ========================================
    // CONFIGURACIÓN DE PÁGINA A4
    // ========================================

    const pageWidthMM = 210;
    const pageHeightMM = 297;
    const marginMM = 15;

    const availableWidthMM = pageWidthMM - marginMM * 2;
    const availableHeightMM = pageHeightMM - marginMM * 2;

    // Anchura de captura en píxeles
    const captureWidth = 794;

    // Altura proporcional al área imprimible A4
    const captureHeight = Math.round(
        captureWidth * (availableHeightMM / availableWidthMM)
    );

    // ========================================
    // CONTENEDOR TEMPORAL
    // ========================================

    const wrapper = document.createElement('div');

    wrapper.style.position = 'absolute';
    wrapper.style.top = '0';
    wrapper.style.left = '-10000px';
    wrapper.style.width = `${captureWidth}px`;
    wrapper.style.backgroundColor = '#ffffff';
    wrapper.style.color = '#000000';
    wrapper.style.zIndex = '-1';
    wrapper.style.pointerEvents = 'none';

    document.body.appendChild(wrapper);

    // ========================================
    // PREPARAR LOS BLOQUES DEL EDITOR
    // ========================================

    const blocks = Array.from(editorElement.children);

    // Páginas que se irán creando
    const pages: HTMLElement[] = [];

    // Página actual
    //let currentPage!: HTMLElement;
    let currentContent!: HTMLElement;

    // Crear una página nueva
    const createPage = () => {

        const page = document.createElement('div');

        page.style.width = `${captureWidth}px`;
        page.style.height = `${captureHeight}px`;
        page.style.backgroundColor = '#ffffff';
        page.style.overflow = 'hidden';
        page.style.boxSizing = 'border-box';

        const content = document.createElement('div');

        content.className = 'editor-content';

        content.style.width = '100%';
        content.style.height = `${captureHeight}px`;
        content.style.overflow = 'visible';
        content.style.backgroundColor = '#ffffff';
        content.style.color = '#000000';

        const editable = editorElement.cloneNode(false) as HTMLElement;

        editable.removeAttribute('contenteditable');
        editable.classList.remove('ProseMirror-focused');

        editable.style.width = '100%';
        editable.style.height = 'auto';
        editable.style.minHeight = '0';
        editable.style.maxHeight = 'none';
        editable.style.overflow = 'visible';
        editable.style.padding = '20px';
        editable.style.boxSizing = 'border-box';
        editable.style.backgroundColor = '#ffffff';
        editable.style.color = '#000000';

        content.appendChild(editable);
        page.appendChild(content);
        wrapper.appendChild(page);

        pages.push(page);

        //currentPage = page;
        currentContent = editable;
    };

    // ========================================
    // DISTRIBUIR LOS BLOQUES ENTRE PÁGINAS
    // ========================================

    createPage();

    for (const block of blocks) {

        const clonedBlock = block.cloneNode(true) as HTMLElement;

        currentContent.appendChild(clonedBlock);



        const contentHeight = currentContent.scrollHeight;

        if (
            contentHeight > captureHeight &&
            currentContent.children.length > 1
        ) {
            currentContent.removeChild(clonedBlock);

            createPage();

            currentContent.appendChild(clonedBlock);
        }
    }

        // ========================================
        // GENERAR EL PDF
        // ========================================

        const fileName = documentTitle
            .trim()
            .replace(/[<>:"/\\|?*]/g, '')
            .replace(/\s+/g, '-') || 'documento';

        try {

            // Esperar a que las fuentes estén cargadas
            await document.fonts.ready;

            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4',
            });

            // Capturar cada página por separado
            for (let i = 0; i < pages.length; i++) {

                const canvas = await html2canvas(pages[i], {
                    scale: 2,
                    useCORS: true,
                    backgroundColor: '#ffffff',
                    logging: false,
                    width: captureWidth,
                    height: captureHeight,
                    windowWidth: captureWidth,
                });

                const imageData = canvas.toDataURL('image/jpeg', 0.98);

                if (i > 0) {
                    pdf.addPage();
                }

                pdf.addImage(
                    imageData,
                    'JPEG',
                    marginMM,
                    marginMM,
                    availableWidthMM,
                    availableHeightMM
                );
            }

            // Descargar el documento
            pdf.save(`${fileName}.pdf`);

        } finally {

            // Eliminar el contenedor temporal
            wrapper.remove();

        }
    }
