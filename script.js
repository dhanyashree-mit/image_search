// ** IMPORTANT: Replace with your actual Unsplash API Access Key **
const API_KEY = "WCEyiP62nCKmu2t79xFFEzYKgM_WQqnlLpUYGvLwvf0"; 
// ** IMPORTANT: Replace with your actual Unsplash API Access Key **


const formEl = document.getElementById("search-form");
const inputEl = document.getElementById("search-input");
const resultsContainer = document.getElementById("image-results-container");
const showMoreButton = document.getElementById("show-more-button");
const audioButton = document.getElementById("audio-input-button");

let inputData = "";
let page = 1;
const IMAGES_PER_PAGE = 12;

// --- Unsplash API Search Function ---
async function searchImages() {
    inputData = inputEl.value.trim();

    // 1. INPUT VALIDATION CHECK (NEW)
    if (inputData === "") {
        resultsContainer.innerHTML = '<p class="error-message">Please enter a search term.</p>';
        showMoreButton.style.display = "none";
        return;
    }

    const url = `https://api.unsplash.com/search/photos?page=${page}&per_page=${IMAGES_PER_PAGE}&query=${inputData}&client_id=${API_KEY}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        const results = data.results;

        // Clear previous results only on the first page load
        if (page === 1) {
            resultsContainer.innerHTML = "";
        }

        if (results.length === 0 && page === 1) {
            resultsContainer.innerHTML = `<p class="no-results">No results found for "${inputData}".</p>`;
            showMoreButton.style.display = "none";
            return;
        }

        results.forEach((result) => {
            const imageWrapper = document.createElement('div');
            imageWrapper.classList.add('image-result');
            
            const image = document.createElement('img');
            image.src = result.urls.small;
            image.alt = result.alt_description || "Unsplash Image";
            
            // Get the description, using a fallback if none exists
            const descriptionText = result.alt_description || "Image description.";
            
            // 2. DESCRIPTION OVERLAY ELEMENT (NEW)
            const descriptionOverlay = document.createElement('div');
            descriptionOverlay.classList.add('image-description-overlay');
            
            const descriptionPara = document.createElement('p');
            descriptionPara.textContent = descriptionText;
            
            descriptionOverlay.appendChild(descriptionPara);

            imageWrapper.appendChild(image);
            imageWrapper.appendChild(descriptionOverlay); // Add the description overlay

            resultsContainer.appendChild(imageWrapper);
        });

        page++;
        // Show the "Show More" button if more pages exist
        if (data.total_pages > page) {
             showMoreButton.style.display = "block";
        } else {
             showMoreButton.style.display = "none";
        }

    } catch (error) {
        console.error("Error fetching images from Unsplash:", error);
        resultsContainer.innerHTML = `<p class="error-message">Error fetching images. Please check your API key and network connection.</p>`;
        showMoreButton.style.display = "none";
    }
}

// --- Event Listeners ---

// 1. Handle Form Submission (Text Search)
formEl.addEventListener("submit", (event) => {
    event.preventDefault(); // Prevent default form submission
    page = 1; // Reset page number for new search
    searchImages();
});

// 2. Handle "Show More" Button Click
showMoreButton.addEventListener("click", () => {
    searchImages();
});

// 3. Handle Audio Input (Speech Recognition)
function startSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Your browser does not support Web Speech API.");
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US'; 
    recognition.interimResults = false; 
    recognition.maxAlternatives = 1;

    audioButton.disabled = true;
    audioButton.textContent = "🔴 Listening...";

    recognition.start();

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        inputEl.value = transcript; 
        
        page = 1; 
        searchImages();
    };

    recognition.onspeechend = () => {
        recognition.stop();
        audioButton.disabled = false;
        audioButton.textContent = "🎙️";
    };

    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        alert(`Speech recognition error: ${event.error}`);
        audioButton.disabled = false;
        audioButton.textContent = "🎙️";
    };
    
    recognition.onnomatch = () => {
        alert("Could not understand the audio. Please try again.");
    };
}

audioButton.addEventListener("click", startSpeechRecognition);

// Initial search on load (using the default value "tech")
document.addEventListener("DOMContentLoaded", () => {
    searchImages();
});