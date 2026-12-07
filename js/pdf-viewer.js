
document.addEventListener("DOMContentLoaded", () => {

    const canvas = document.getElementById("pdfCanvas");
    const container = document.getElementById("pdfCanvasContainer");

    if (!canvas || !container || typeof pdfjsLib === "undefined") {
        console.error("No se encontró el visor PDF o la biblioteca PDF.js.");
        return;
    }

    // Configuración del documento
    pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

    const pdfUrl = "../documentos/TP4.pdf";

    // Elementos
    const previousButton = document.getElementById("pdfPrevious");
    const nextButton = document.getElementById("pdfNext");
    const zoomInButton = document.getElementById("pdfZoomIn");
    const zoomOutButton = document.getElementById("pdfZoomOut");
    const fitWidthButton = document.getElementById("pdfFitWidth");

    const currentPageLabel = document.getElementById("pdfCurrentPage");
    const totalPagesLabel = document.getElementById("pdfTotalPages");
    const zoomLabel = document.getElementById("pdfZoomLevel");

    const loadingMessage = document.getElementById("pdfLoading");
    const errorMessage = document.getElementById("pdfError");

    const context = canvas.getContext("2d");

    let pdfDocument = null;
    let currentPage = 1;
    let zoom = 1;
    let renderTask = null;
    let rendering = false;
    let pendingPage = null;

    const minZoom = 0.5;
    const maxZoom = 2.5;
    const zoomStep = 0.15;

    // Cargar PDF
    pdfjsLib.getDocument(pdfUrl).promise
        .then(pdf => {

            pdfDocument = pdf;

            totalPagesLabel.textContent = pdf.numPages;

            loadingMessage.style.display = "none";

            fitWidth();

        })
        .catch(error => {

            console.error("Error al cargar el PDF:", error);

            loadingMessage.style.display = "none";
            errorMessage.hidden = false;

        });

    // Dibujar página
    async function renderPage(pageNumber) {

        if (!pdfDocument) return;

        if (rendering) {
            pendingPage = pageNumber;

            if (renderTask) {
                try {
                    renderTask.cancel();
                } catch (error) {
                    // La tarea puede haber finalizado.
                }
            }

            return;
        }

        rendering = true;

        try {

            const page = await pdfDocument.getPage(pageNumber);

            const baseViewport = page.getViewport({ scale: 1 });

            const viewport = page.getViewport({
                scale: zoom
            });

            const pixelRatio = window.devicePixelRatio || 1;

            canvas.width = Math.floor(viewport.width * pixelRatio);
            canvas.height = Math.floor(viewport.height * pixelRatio);

            canvas.style.width = `${viewport.width}px`;
            canvas.style.height = `${viewport.height}px`;

            context.setTransform(
                pixelRatio, 0,
                0, pixelRatio,
                0, 0
            );

            const task = page.render({
                canvasContext: context,
                viewport: viewport
            });

            renderTask = task;

            await task.promise;

            currentPage = pageNumber;

            currentPageLabel.textContent = currentPage;
            zoomLabel.textContent = `${Math.round(zoom * 100)}%`;

            previousButton.disabled = currentPage <= 1;
            nextButton.disabled = currentPage >= pdfDocument.numPages;

            container.scrollTop = 0;
            container.scrollLeft = 0;

            renderTask = null;

        } catch (error) {

            if (error.name !== "RenderingCancelledException") {
                console.error("Error al dibujar la página:", error);
            }

        } finally {

            rendering = false;

            if (pendingPage !== null) {
                const nextPage = pendingPage;
                pendingPage = null;
                renderPage(nextPage);
            }

        }
    }

    // Página anterior
    previousButton.addEventListener("click", () => {

        if (currentPage > 1) {
            renderPage(currentPage - 1);
        }

    });

    // Página siguiente
    nextButton.addEventListener("click", () => {

        if (pdfDocument && currentPage < pdfDocument.numPages) {
            renderPage(currentPage + 1);
        }

    });

    // Aumentar zoom
    zoomInButton.addEventListener("click", () => {

        if (zoom < maxZoom) {
            zoom = Math.min(zoom + zoomStep, maxZoom);
            renderPage(currentPage);
        }

    });

    // Reducir zoom
    zoomOutButton.addEventListener("click", () => {

        if (zoom > minZoom) {
            zoom = Math.max(zoom - zoomStep, minZoom);
            renderPage(currentPage);
        }

    });

    // Ajustar al ancho disponible
    function fitWidth() {

        if (!pdfDocument) return;

        pdfDocument.getPage(currentPage).then(page => {

            const baseViewport = page.getViewport({ scale: 1 });

            const availableWidth = container.clientWidth - 40;

            zoom = Math.min(
                availableWidth / baseViewport.width,
                1.5
            );

            zoom = Math.max(zoom, minZoom);

            renderPage(currentPage);

        });

    }

    fitWidthButton.addEventListener("click", fitWidth);

    // Navegación con teclado
    document.addEventListener("keydown", event => {

        if (!pdfDocument) return;

        if (event.target.closest("input, textarea, select, button, a")) {
            return;
        }

        if (event.key === "ArrowRight" && currentPage < pdfDocument.numPages) {
            renderPage(currentPage + 1);
        }

        if (event.key === "ArrowLeft" && currentPage > 1) {
            renderPage(currentPage - 1);
        }

    });

});

