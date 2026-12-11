console.log("nar4frame loaded");

document.addEventListener("DOMContentLoaded", () => {

    // ==================================================
    // ACTIVE NAVIGATION
    // ==================================================

    const currentPage = window.location.pathname.split("/").pop() || "index.html";

    const navLinks = document.querySelectorAll("header nav a");

    navLinks.forEach(link => {

        link.classList.remove("active");

        const href = link.getAttribute("href");

        if (href === currentPage) {
            link.classList.add("active");
        }

    });

    // ==================================================
    // GALLERY
    // ==================================================

    const filterButtons = document.querySelectorAll(".filter-menu button");
    const galleryItems = document.querySelectorAll(".gallery-item");
    const loadMoreBtn = document.querySelector("#load-more .btn");

    if (galleryItems.length) {

        const itemsPerPage = 6;

        let currentCategory = "all";
        let visibleItems = itemsPerPage;

        function updateGallery() {

            let visibleCount = 0;

            galleryItems.forEach(item => {

                const match =
                    currentCategory === "all" ||
                    item.classList.contains(currentCategory);

                if (match && visibleCount < visibleItems) {

                    item.style.display = "";

                    visibleCount++;

                } else {

                    item.style.display = "none";

                }

            });

            if (loadMoreBtn) {

                const totalVisible = [...galleryItems].filter(item =>
                    currentCategory === "all" ||
                    item.classList.contains(currentCategory)
                ).length;

                loadMoreBtn.style.display =
                    visibleItems >= totalVisible ? "none" : "";

            }

        }

        // FILTER

        filterButtons.forEach(button => {

            button.addEventListener("click", () => {

                filterButtons.forEach(btn =>
                    btn.classList.remove("active")
                );

                button.classList.add("active");

                currentCategory = button.textContent.trim().toLowerCase().replace("nar4frame ", "");

                visibleItems = itemsPerPage;

                updateGallery();

            });

        });

        // LOAD MORE

        if (loadMoreBtn) {

            loadMoreBtn.addEventListener("click", () => {

                visibleItems += itemsPerPage;

                updateGallery();

            });

        }

        updateGallery();

    }

});


// ==================================================
// NAR4FRAME IMAGE PROTECTION
// Disable Right Click + Drag on Photos
// ==================================================

function protectImages(root = document) {
    root.querySelectorAll("img").forEach(img => {

        // Lewati logo
        if (img.closest(".logo")) return;

        img.setAttribute("draggable", "false");
    });
}

// Proteksi foto yang sudah ada
document.addEventListener("DOMContentLoaded", () => {

    protectImages();

    // Proteksi foto yang dimuat kemudian
    const imageObserver = new MutationObserver(mutations => {

        mutations.forEach(mutation => {

            mutation.addedNodes.forEach(node => {

                if (node.nodeType !== 1) return;

                if (node.tagName === "IMG") {
                    protectImages(node.parentElement || document);
                } else {
                    protectImages(node);
                }

            });

        });

    });

    imageObserver.observe(document.body, {
        childList: true,
        subtree: true
    });

});

// Cegah drag foto
document.addEventListener("dragstart", event => {

    if (event.target.closest("img:not(.logo img)")) {
        event.preventDefault();
    }

});

// Cegah klik kanan pada foto
document.addEventListener("contextmenu", event => {

    if (event.target.closest("img:not(.logo img)")) {
        event.preventDefault();
    }

});
