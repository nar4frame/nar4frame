document.addEventListener("DOMContentLoaded", async () => {

    const status = document.getElementById("status");
    const artwork = document.getElementById("artwork");

    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get("id");

    if (!requestedId) {
        status.textContent = "Photograph not found.";
        return;
    }

    try {

        const response = await fetch("data/photos.json");

        if (!response.ok) {
            throw new Error("Unable to load photo data.");
        }

        const data = await response.json();

        let currentPhoto = null;
        let currentCategory = "";
        let photos = [];

        for (const category of ["landscape", "nature"]) {

            const collection = data[category] || [];

            const found = collection.find(photo => {

                const filename = photo.image
                    .split("/")
                    .pop()
                    .replace(/\.[^/.]+$/, "");

                return (
                    photo.id === requestedId ||
                    photo.title === requestedId ||
                    filename === requestedId
                );

            });

            if (found) {
                currentPhoto = found;
                currentCategory = category;
                photos = collection;
                break;
            }

        }

        if (!currentPhoto) {
            throw new Error("Photograph not found.");
        }

        // PHOTO

        const image = document.getElementById("artworkImage");

        image.src = currentPhoto.image;
        image.alt = currentPhoto.title || "nar4frame photography";

        // INFORMATION

        document.getElementById("artworkTitle").textContent =
            currentPhoto.title || "";

        document.getElementById("artworkLocation").textContent =
            currentPhoto.location || "";

        // PAGE TITLE

        document.title =
            `${currentPhoto.title} | nar4frame`;

        // COLLECTION LINK

        document.getElementById("backCollection").href =
            `${currentCategory}.html`;

        // PREVIOUS & NEXT

        const index = photos.indexOf(currentPhoto);

        const previous = document.getElementById("previousPhoto");
        const next = document.getElementById("nextPhoto");

        function photoURL(photo) {

            return "artwork.html?id=" +
                encodeURIComponent(photo.title);

        }

        if (index > 0) {

            previous.href = photoURL(photos[index - 1]);
            previous.hidden = false;

        }

        if (index < photos.length - 1) {

            next.href = photoURL(photos[index + 1]);
            next.hidden = false;

        }

        // SHOW ARTWORK

        status.hidden = true;
        artwork.hidden = false;

    } catch (error) {

        console.error("Artwork error:", error);

        status.textContent = error.message;

    }

});
