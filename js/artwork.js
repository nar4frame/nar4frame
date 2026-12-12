// ==================================================
// ARTWORK PAGE — NAR4FRAME V4
// Data source: data/photos.json
// ==================================================

document.addEventListener("DOMContentLoaded", async () => {

    const params = new URLSearchParams(window.location.search);
    const artworkId = params.get("id");

    try {

        // LOAD PHOTO DATA
        const response = await fetch("data/photos.json");

        if (!response.ok) {
            throw new Error("Unable to load photos.json");
        }

        const data = await response.json();

        // CREATE UNIQUE ID FROM IMAGE FILENAME
        const artworks = Object.entries(data).flatMap(([category, photos]) => {

            return photos.map(photo => {

                const filename = photo.image.split("/").pop();
                const id = filename.replace(/\.[^/.]+$/, "");

                return {
                    ...photo,
                    id,
                    category
                };

            });

        });

        // FIND CURRENT ARTWORK
const currentArtwork = artworkId === "featured"
    ? {
        id: "featured",
        title: "Featured Photography",
        image: "images/featured.webp",
        location: "",
        category: "Featured"
    }
    : artworks.find(item => item.id === artworkId);

        if (!currentArtwork) {
            console.warn("Artwork not found:", artworkId);
            return;
        }


        // ==================================================
        // SEO
        // ==================================================

        document.title = `${currentArtwork.title} | nar4frame`;

        const absoluteImage = new URL(
            currentArtwork.image,
            window.location.origin
        ).href;

        document.querySelector('meta[name="description"]')
            ?.setAttribute("content", currentArtwork.title);

        document.querySelector('link[rel="canonical"]')
            ?.setAttribute("href", window.location.href);

        document.querySelector('meta[property="og:title"]')
            ?.setAttribute("content", currentArtwork.title);

        document.querySelector('meta[property="og:description"]')
            ?.setAttribute("content", currentArtwork.title);

        document.querySelector('meta[property="og:image"]')
            ?.setAttribute("content", absoluteImage);

        document.querySelector('meta[property="og:url"]')
            ?.setAttribute("content", window.location.href);

        document.querySelector('meta[name="twitter:title"]')
            ?.setAttribute("content", currentArtwork.title);

        document.querySelector('meta[name="twitter:description"]')
            ?.setAttribute("content", currentArtwork.title);

        document.querySelector('meta[name="twitter:image"]')
            ?.setAttribute("content", absoluteImage);


        // ==================================================
        // HERO IMAGE
        // ==================================================

        const artworkImage = document.getElementById("artwork-image");

        artworkImage.src = currentArtwork.image;
        artworkImage.alt = currentArtwork.title;
        artworkImage.draggable = false;

        artworkImage.style.pointerEvents = "none";
        artworkImage.style.webkitUserDrag = "none";
        artworkImage.style.webkitTouchCallout = "none";
        artworkImage.style.userSelect = "none";
        artworkImage.style.webkitUserSelect = "none";

        const artworkContainer = artworkImage.parentElement;

        if (!artworkContainer.querySelector(".image-protection")) {

            const protection = document.createElement("div");

            protection.className = "image-protection";

            artworkContainer.appendChild(protection);

        }

        document.getElementById("artwork-category").textContent =
            currentArtwork.category.toUpperCase();

        document.getElementById("artwork-title").textContent =
            currentArtwork.title;

        document.getElementById("artwork-location").textContent =
            currentArtwork.location || "-";

        document.getElementById("artwork-published").textContent = "-";

        document.getElementById("artwork-story").textContent = "";


        // ==================================================
        // UNIQUE VIEW COUNTER
        // ==================================================

        const storageKey = `nar4_view_${artworkId}`;

        const updateViewDisplay = () => {

            fetch(`https://nar4frame-analytics.nar4frame.workers.dev/view/${artworkId}`)

                .then(response => response.json())

                .then(data => {

                    const viewElement =
                        document.getElementById("artwork-views");

                    if (!viewElement) return;

                    const label = data.views === 1 ? "View" : "Views";

                    viewElement.textContent = `${data.views} ${label}`;

                })

                .catch(error => {
                    console.error("View Counter Error:", error);
                });

        };

        if (!localStorage.getItem(storageKey)) {

            fetch(`https://nar4frame-analytics.nar4frame.workers.dev/view/${artworkId}`, {
                method: "POST"
            })

            .then(response => {

                if (!response.ok) {
                    throw new Error("Failed to save view");
                }

                localStorage.setItem(storageKey, "true");

                updateViewDisplay();

            })

            .catch(error => {
                console.error("View Counter Error:", error);
            });

        } else {

            updateViewDisplay();

        }


        // ==================================================
        // LIKE COUNTER
        // ==================================================

        const likeStorageKey = `nar4_like_${artworkId}`;

        const updateLikeDisplay = () => {

            fetch(`https://nar4frame-analytics.nar4frame.workers.dev/like/${artworkId}`)

                .then(response => response.json())

                .then(data => {

                    const likeElement =
                        document.getElementById("artwork-likes");

                    if (!likeElement) return;

                    const label = data.likes === 1 ? "Like" : "Likes";

                    likeElement.textContent = `${data.likes} ${label}`;

                })

                .catch(error => {
                    console.error("Like Counter Error:", error);
                });

        };

        const likeButton = document.getElementById("like-button");

        if (likeButton) {

            updateLikeDisplay();

            likeButton.addEventListener("click", () => {

                if (localStorage.getItem(likeStorageKey)) return;

                fetch(`https://nar4frame-analytics.nar4frame.workers.dev/like/${artworkId}`, {
                    method: "POST"
                })

                .then(response => {

                    if (!response.ok) {
                        throw new Error("Failed to save Like");
                    }

                    return response.json();

                })

                .then(() => {

                    localStorage.setItem(likeStorageKey, "true");

                    updateLikeDisplay();

                })

                .catch(error => {
                    console.error("Like Counter Error:", error);
                });

            });

        }


        // ==================================================
        // RELATED WORKS
        // ==================================================

        const relatedGallery =
            document.getElementById("related-gallery");

        if (relatedGallery) {

            relatedGallery.innerHTML = "";

            const relatedWorks = artworks.filter(item =>
                item.category === currentArtwork.category &&
                item.id !== currentArtwork.id
            );

            relatedWorks.slice(0, 3).forEach(item => {

                const card = document.createElement("a");

                card.href = `artwork.html?id=${encodeURIComponent(item.id)}`;

                card.className = "gallery-item";

                const img = document.createElement("img");

                img.src = item.image;
                img.alt = item.title;
                img.draggable = false;

                img.style.pointerEvents = "none";

                const protection = document.createElement("div");

                protection.className = "image-protection";

                const title = document.createElement("h3");

                title.textContent = item.title;

                card.appendChild(img);
                card.appendChild(protection);
                card.appendChild(title);

                relatedGallery.appendChild(card);

            });

        }


        // ==================================================
        // PREVIOUS & NEXT
        // ==================================================

        const categoryArtworks = artworks.filter(item =>
            item.category === currentArtwork.category
        );

        const currentIndex = categoryArtworks.findIndex(item =>
            item.id === currentArtwork.id
        );

        const previousButton =
            document.getElementById("previous-artwork");

        const nextButton =
            document.getElementById("next-artwork");

        if (previousButton) {

            if (currentIndex > 0) {

                previousButton.href =
                    `artwork.html?id=${encodeURIComponent(categoryArtworks[currentIndex - 1].id)}`;

            } else {

                previousButton.remove();

            }

        }

        if (nextButton) {

            if (currentIndex < categoryArtworks.length - 1) {

                nextButton.href =
                    `artwork.html?id=${encodeURIComponent(categoryArtworks[currentIndex + 1].id)}`;

            } else {

                nextButton.remove();

            }

        }

    } catch (error) {

        console.error("Artwork Page Error:", error);

    }

});
