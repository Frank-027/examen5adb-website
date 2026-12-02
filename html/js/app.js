const imageList = document.getElementById("image-list");
const audioList = document.getElementById("audio-list");
const textList = document.getElementById("text-list");

const searchInput = document.getElementById("search-input");
const fileCount = document.getElementById("file-count");
const libraryTitle = document.getElementById("library-title");
const noResults = document.getElementById("no-results");

const filterButtons = document.querySelectorAll(".filter-button");

let allFiles = [];
let currentFilter = "all";


async function loadFiles() {
    try {
        const response = await fetch("data/files.json");

        if (!response.ok) {
            throw new Error("Bestandenlijst kon niet worden geladen.");
        }

        const files = await response.json();

        allFiles = [
            ...files.images,
            ...files.audio,
            ...(files.texts || [])
        ];

        displayFiles();

    } catch (error) {
        console.error("Fout:", error);
        noResults.hidden = false;
        noResults.textContent = "De bestanden konden niet worden geladen.";
    }
}


function displayFiles() {

    const searchTerm = searchInput.value.toLowerCase();

    const filteredFiles = allFiles.filter(file => {

        const matchesSearch = file.name.toLowerCase().includes(searchTerm);

        const matchesFilter =
            currentFilter === "all" || file.type === currentFilter;

        return matchesSearch && matchesFilter;
    });

    imageList.innerHTML = "";
    audioList.innerHTML = "";
    textList.innerHTML = "";

    const images = filteredFiles.filter(file => file.type === "images");
    const audio = filteredFiles.filter(file => file.type === "audio");
    const texts = filteredFiles.filter(file => file.type === "texts");

    images.forEach(displayImage);
    audio.forEach(displayAudio);
    texts.forEach(displayText);

    fileCount.textContent = `${filteredFiles.length} bestanden`;

    noResults.hidden = filteredFiles.length !== 0;

    libraryTitle.textContent =
        currentFilter === "images" ? "Afbeeldingen" :
        currentFilter === "audio" ? "Geluidsbestanden" :
        currentFilter === "texts" ? "Tekstfragmenten" :
        "Alle bestanden";
}


function displayImage(file) {

    const card = document.createElement("article");
    card.className = "image-card";

    const img = document.createElement("img");
    img.src = file.url;
    img.alt = file.name;
    img.loading = "lazy";

    const content = document.createElement("div");
    content.className = "card-content";

    const title = document.createElement("h3");
    title.textContent = file.name;

    const size = document.createElement("span");
    size.className = "file-size";
    size.textContent = file.formattedSize;

    const link = createDownloadLink(file);
    const copyUrl = createCopyButton(file, "url");
    const copyHtml = createCopyButton(file, "html");

    content.append(title, size, link, copyUrl, copyHtml);
    card.append(img, content);

    imageList.append(card);
}


function displayAudio(file) {

    const card = document.createElement("article");
    card.className = "audio-card";

    const title = document.createElement("h3");
    title.textContent = file.name;

    const size = document.createElement("span");
    size.className = "file-size";
    size.textContent = file.formattedSize;

    const player = document.createElement("audio");
    player.controls = true;
    player.preload = "none";

    const source = document.createElement("source");
    source.src = file.url;

    player.append(source);

    const link = createDownloadLink(file);
    const copyUrl = createCopyButton(file, "url");
    const copyHtml = createCopyButton(file, "html");

    card.append(title, size, player, link, copyUrl, copyHtml);

    audioList.append(card);
}


function displayText(file) {

    const card = document.createElement("article");
    card.className = "text-card";

    const title = document.createElement("h3");
    title.textContent = file.name;

    const size = document.createElement("span");
    size.className = "file-size";
    size.textContent = file.formattedSize;

    const previewButton = document.createElement("button");
    previewButton.className = "copy-link";
    previewButton.textContent = "Bekijk tekst";

    const preview = document.createElement("pre");
    preview.className = "text-preview";
    preview.hidden = true;

    previewButton.addEventListener("click", async () => {

        if (preview.hidden) {

            if (!preview.textContent) {
                try {
                    const response = await fetch(file.url);

                    if (!response.ok) {
                        throw new Error("Tekstbestand kon niet worden geladen.");
                    }

                    preview.textContent = await response.text();

                } catch (error) {
                    console.error(error);
                    preview.textContent = "De tekst kon niet worden geladen.";
                }
            }

            preview.hidden = false;
            previewButton.textContent = "Verberg tekst";

        } else {

            preview.hidden = true;
            previewButton.textContent = "Bekijk tekst";
        }
    });

    const link = createDownloadLink(file);
    const copyUrl = createCopyButton(file, "url");
    const copyHtml = createCopyButton(file, "html");

    card.append(title, size, previewButton, link, copyUrl, copyHtml, preview);

    textList.append(card);
}


function createDownloadLink(file) {

    const link = document.createElement("a");

    link.href = file.url;
    link.download = file.name;
    link.className = "download-link";
    link.textContent = "Download";

    return link;
}


function escapeHtml(text) {

    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


async function copyText(text) {

    if (navigator.clipboard &&
        navigator.clipboard.writeText) {

        try {
            await navigator.clipboard.writeText(text);
            return;
        } catch (error) {
            console.warn("Clipboard API niet beschikbaar, fallback wordt gebruikt.");
        }
    }

    const textarea = document.createElement("textarea");

    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "0";

    document.body.appendChild(textarea);

    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);

    const success = document.execCommand("copy");

    document.body.removeChild(textarea);

    if (!success) {
        throw new Error("Kopiëren is niet gelukt.");
    }
}


function createCopyButton(file, format) {

    const button = document.createElement("button");

    button.className = "copy-link";

    const originalText =
        format === "url" ? "Kopieer URL" : "Kopieer HTML";

    button.textContent = originalText;

    button.addEventListener("click", async () => {

        const fullUrl = new URL(file.url, window.location.origin).href;

        let textToCopy = fullUrl;

        if (format === "html" && file.type === "images") {

            textToCopy = `<img src="${fullUrl}" alt="${file.name}">`;

        }

        if (format === "html" && file.type === "audio") {

            const extension = file.name.split(".").pop().toLowerCase();

            const mimeTypes = {
                mp3: "audio/mpeg",
                wav: "audio/wav",
                ogg: "audio/ogg"
            };

            const mimeType = mimeTypes[extension] || "audio/mpeg";

            textToCopy =
                `<audio controls>\n` +
                `    <source src="${fullUrl}" type="${mimeType}">\n` +
                `</audio>`;
        }

        if (format === "html" && file.type === "texts") {

            try {
                const response = await fetch(file.url);

                if (!response.ok) {
                    throw new Error("Tekstbestand kon niet worden geladen.");
                }

                const content = await response.text();
                const safeContent = escapeHtml(content)
                    .replace(/\r?\n/g, "<br>\n");

                textToCopy = `<p>\n${safeContent}\n</p>`;

            } catch (error) {
                console.error(error);
                button.textContent = "Kopiëren mislukt";
                return;
            }
        }

        try {

            await copyText(textToCopy);

            button.textContent = "Gekopieerd!";

            setTimeout(() => {
                button.textContent = originalText;
            }, 2000);

        } catch (error) {

            console.error("Kopiëren mislukt:", error);

            button.textContent = "Kopiëren mislukt";

            setTimeout(() => {
                button.textContent = originalText;
            }, 2000);
        }
    });

    return button;
}


// Zoekfunctie
searchInput.addEventListener("input", displayFiles);


// Filters
filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(item => item.classList.remove("active"));

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        displayFiles();
    });
});


// Start de applicatie
loadFiles();