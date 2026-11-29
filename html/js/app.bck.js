const imageList = document.getElementById("image-list");
const audioList = document.getElementById("audio-list");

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
            ...files.audio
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

    const images = filteredFiles.filter(file => file.type === "images");
    const audio = filteredFiles.filter(file => file.type === "audio");

    images.forEach(displayImage);
    audio.forEach(displayAudio);

    fileCount.textContent = `${filteredFiles.length} bestanden`;

    noResults.hidden = filteredFiles.length !== 0;

    libraryTitle.textContent =
        currentFilter === "images" ? "Afbeeldingen" :
        currentFilter === "audio" ? "Geluidsbestanden" :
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


function createDownloadLink(file) {

    const link = document.createElement("a");

    link.href = file.url;
    link.download = file.name;
    link.className = "download-link";
    link.textContent = "Download";

    return link;
}


function createCopyButton(file, format) {

    const button = document.createElement("button");

    button.className = "copy-link";

    button.textContent =
        format === "url" ? "Kopieer URL" : "Kopieer HTML";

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

        try {
            await navigator.clipboard.writeText(textToCopy);

            button.textContent = "Gekopieerd!";

            setTimeout(() => {
                button.textContent =
                    format === "url" ? "Kopieer URL" : "Kopieer HTML";
            }, 2000);

        } catch (error) {
            console.error("Kopiëren mislukt:", error);
            button.textContent = "Kopiëren mislukt";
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