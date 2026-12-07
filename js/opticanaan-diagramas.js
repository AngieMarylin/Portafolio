/* =====================================================
   VISOR INTERACTIVO DE DIAGRAMAS OPTICANAÁN
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const lightbox = document.getElementById("optiLightbox");
    const lightboxImage = document.getElementById("lightboxImage");
    const lightboxTitle = document.getElementById("optiLightboxTitle");
    const lightboxContent = document.getElementById("lightboxContent");

    const zoomLevel = document.getElementById("zoomLevel");

    const zoomIn = document.getElementById("zoomIn");
    const zoomOut = document.getElementById("zoomOut");
    const zoomReset = document.getElementById("zoomReset");
    const closeButton = document.getElementById("closeLightbox");
    const fullscreenButton = document.getElementById("fullscreenDiagram");

    if (!lightbox) return;

    let zoom = 1;

    function updateZoom() {
        lightboxImage.style.transform = `scale(${zoom})`;
        zoomLevel.textContent = `${Math.round(zoom * 100)}%`;
    }

    function openDiagram(button) {

        lightboxImage.src = button.dataset.image;
        lightboxImage.alt = button.dataset.title;
        lightboxTitle.textContent = button.dataset.title;

        zoom = 1;
        updateZoom();

        lightbox.classList.add("is-open");
        lightbox.setAttribute("aria-hidden", "false");

        document.body.classList.add("opti-no-scroll");
    }

    function closeDiagram() {

        lightbox.classList.remove("is-open");
        lightbox.setAttribute("aria-hidden", "true");

        document.body.classList.remove("opti-no-scroll");

        lightboxImage.src = "";

    }

    document.querySelectorAll(".opti-open-diagram").forEach(button => {

        button.addEventListener("click", () => {
            openDiagram(button);
        });

    });

    zoomIn.addEventListener("click", () => {

        zoom = Math.min(zoom + 0.25, 4);
        updateZoom();

    });

    zoomOut.addEventListener("click", () => {

        zoom = Math.max(zoom - 0.25, 0.5);
        updateZoom();

    });

    zoomReset.addEventListener("click", () => {

        zoom = 1;
        updateZoom();

        lightboxContent.scrollTo({
            top: 0,
            left: 0,
            behavior: "smooth"
        });

    });

    closeButton.addEventListener("click", closeDiagram);

    lightbox.addEventListener("click", event => {

        if (event.target === lightbox) {
            closeDiagram();
        }

    });

    fullscreenButton.addEventListener("click", async () => {

        try {

            if (!document.fullscreenElement) {
                await lightbox.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }

        } catch (error) {
            console.error("No se pudo activar pantalla completa:", error);
        }

    });

    document.addEventListener("keydown", event => {

        if (!lightbox.classList.contains("is-open")) return;

        if (event.key === "Escape") {
            closeDiagram();
        }

        if (event.key === "+" || event.key === "=") {
            zoom = Math.min(zoom + 0.25, 4);
            updateZoom();
        }

        if (event.key === "-") {
            zoom = Math.max(zoom - 0.25, 0.5);
            updateZoom();
        }

    });

});