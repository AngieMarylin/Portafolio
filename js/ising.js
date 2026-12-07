
document.addEventListener("DOMContentLoaded", () => {

    const image = document.getElementById("isingSpinImage");
    const temperatureLabel = document.getElementById("isingTemperatureLabel");
    const stateLabel = document.getElementById("isingStateLabel");

    const previousButton = document.getElementById("isingPrevious");
    const nextButton = document.getElementById("isingNext");
    const playButton = document.getElementById("isingPlay");

    const progress = document.getElementById("isingProgress");
    const temperatureButtons = document.querySelectorAll(".ising-temp");

    // Comprobar que los elementos principales existen.
    if (!image || !temperatureLabel || !stateLabel ||
        !previousButton || !nextButton || !playButton || !progress) {
        console.error("No se encontraron todos los elementos del visor Ising.");
        return;
    }

    const configurations = [
        {
            temperature: "1.0",
            image: "../img/ising/ising-t1.png",
            state: "ESTADO ORDENADO"
        },
        {
            temperature: "2.0",
            image: "../img/ising/ising-t2.png",
            state: "INICIO DEL DESORDEN"
        },
        {
            temperature: "2.4",
            image: "../img/ising/ising-t24.png",
            state: "REGIÓN CRÍTICA"
        },
        {
            temperature: "3.0",
            image: "../img/ising/ising-t3.png",
            state: "ESTADO DESORDENADO"
        },
        {
            temperature: "5.0",
            image: "../img/ising/ising-t5.png",
            state: "ALTA TEMPERATURA"
        }
    ];

    let currentIndex = 0;
    let playing = false;
    let interval = null;

    const duration = 1800;

    // Precargar imágenes.
    configurations.forEach(configuration => {
        const preload = new Image();
        preload.src = configuration.image;
    });

    // Mostrar una configuración específica.
    function showConfiguration(index) {

        currentIndex = (index + configurations.length) % configurations.length;

        const configuration = configurations[currentIndex];

        image.classList.add("is-changing");

        image.onload = () => {
            image.classList.remove("is-changing");
        };

        image.onerror = () => {
            image.classList.remove("is-changing");
            console.error("Error al cargar:", configuration.image);
        };

        image.src = configuration.image;

        image.alt = `Configuración de espines a temperatura ${configuration.temperature}`;

        temperatureLabel.textContent = `T = ${configuration.temperature}`;
        stateLabel.textContent = configuration.state;

        // Actualizar botones de temperatura.
        temperatureButtons.forEach(button => {
            const selected = Number(button.dataset.index) === currentIndex;

            button.classList.toggle("active", selected);
            button.setAttribute("aria-pressed", selected ? "true" : "false");
        });

        // Actualizar barra de progreso.
        progress.style.width =
            `${((currentIndex + 1) / configurations.length) * 100}%`;
    }

    // Detener evolución.
    function stopAnimation() {

        if (interval !== null) {
            clearInterval(interval);
            interval = null;
        }

        playing = false;

        playButton.textContent = "REPRODUCIR";
        playButton.setAttribute("aria-label", "Reproducir evolución");
    }

    // Iniciar evolución.
    function startAnimation() {

        if (playing) return;

        playing = true;

        playButton.textContent = "PAUSAR";
        playButton.setAttribute("aria-label", "Pausar evolución");

        interval = setInterval(() => {
            showConfiguration(currentIndex + 1);
        }, duration);
    }

    // Alternar reproducción y pausa.
    playButton.addEventListener("click", () => {

        if (playing) {
            stopAnimation();
        } else {
            startAnimation();
        }

    });

    // Configuración anterior.
    previousButton.addEventListener("click", () => {

        stopAnimation();
        showConfiguration(currentIndex - 1);

    });

    // Configuración siguiente.
    nextButton.addEventListener("click", () => {

        stopAnimation();
        showConfiguration(currentIndex + 1);

    });

    // Selección individual de temperatura.
    temperatureButtons.forEach(button => {

        button.addEventListener("click", () => {

            stopAnimation();

            const selectedIndex = Number(button.dataset.index);

            if (
                Number.isInteger(selectedIndex) &&
                selectedIndex >= 0 &&
                selectedIndex < configurations.length
            ) {
                showConfiguration(selectedIndex);
            }

        });

    });

    // Navegación con teclado.
    document.addEventListener("keydown", event => {

        // Evitar interferir con otros controles.
        if (event.target.matches("input, textarea, select")) return;

        if (event.key === "ArrowRight") {
            stopAnimation();
            showConfiguration(currentIndex + 1);
        }

        if (event.key === "ArrowLeft") {
            stopAnimation();
            showConfiguration(currentIndex - 1);
        }

    });

    // Estado inicial.
    showConfiguration(0);

    // Iniciar automáticamente.
    startAnimation();

});
document.addEventListener("click", event => {

    const button = event.target.closest(
        "#isingPlay, #isingPrevious, #isingNext, .ising-temp"
    );

    if (button) {
        console.log("CLIC DETECTADO:", button.id || button.textContent.trim());
    }

}, true);