
document.addEventListener("DOMContentLoaded", () => {

    const images = Array.from(
        document.querySelectorAll(".ntp1-zoomable")
    );

    const lightbox = document.getElementById("ntp1Lightbox");
    const lightboxImage = document.getElementById("ntp1LightboxImage");

    const closeButton = document.getElementById("ntp1LightboxClose");
    const previousButton = document.getElementById("ntp1LightboxPrev");
    const nextButton = document.getElementById("ntp1LightboxNext");

    const counter = document.getElementById("ntp1LightboxCounter");

    if (!lightbox || !lightboxImage || images.length === 0) {
        return;
    }

    let currentIndex = 0;

    function showImage(index) {

        currentIndex = (index + images.length) % images.length;

        const selectedImage = images[currentIndex];

        lightboxImage.src = selectedImage.src;
        lightboxImage.alt = selectedImage.alt;

        counter.textContent =
            `FIGURA ${currentIndex + 1} / ${images.length}`;

    }

    function openLightbox(index) {

        showImage(index);

        lightbox.classList.add("active");
        lightbox.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

    }

    function closeLightbox() {

        lightbox.classList.remove("active");
        lightbox.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";

        lightboxImage.src = "";

    }

    images.forEach((image, index) => {

        image.addEventListener("click", () => {
            openLightbox(index);
        });

    });

    closeButton.addEventListener("click", closeLightbox);

    previousButton.addEventListener("click", () => {
        showImage(currentIndex - 1);
    });

    nextButton.addEventListener("click", () => {
        showImage(currentIndex + 1);
    });

    lightbox.addEventListener("click", (event) => {

        if (event.target === lightbox) {
            closeLightbox();
        }

    });

    document.addEventListener("keydown", (event) => {

        if (!lightbox.classList.contains("active")) {
            return;
        }

        if (event.key === "Escape") {
            closeLightbox();
        }

        if (event.key === "ArrowRight") {
            showImage(currentIndex + 1);
        }

        if (event.key === "ArrowLeft") {
            showImage(currentIndex - 1);
        }

    });

});
