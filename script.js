
/* ==================================
   DIGITAL PORTFOLIO BUILDER
   HOME PAGE JAVASCRIPT
================================== */

// 1. Display the current year in footer

const yearElement = document.getElementById("currentYear");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}


// 2. Close mobile navigation after clicking a link

const navigationLinks = document.querySelectorAll(
    ".navbar-nav .nav-link"
);

const navigationMenu = document.getElementById("mainNavigation");

navigationLinks.forEach(function(link) {

    link.addEventListener("click", function() {

        if (
            window.innerWidth < 992 &&
            navigationMenu.classList.contains("show")
        ) {
            const collapse = bootstrap.Collapse.getOrCreateInstance(
                navigationMenu
            );

            collapse.hide();
        }

    });

});


// 3. Show the active navigation section while scrolling

const pageSections = document.querySelectorAll(
    "section[id]"
);

const menuLinks = document.querySelectorAll(
    ".navbar-nav .nav-link"
);

function updateActiveNavigation() {

    let currentSection = "home";

    pageSections.forEach(function(section) {

        const sectionTop = section.offsetTop - 130;

        if (window.scrollY >= sectionTop) {
            currentSection = section.getAttribute("id");
        }

    });

    menuLinks.forEach(function(link) {

        link.classList.remove("active");

        if (link.getAttribute("href") === "#" + currentSection) {
            link.classList.add("active");
        }

    });

}

window.addEventListener("scroll", updateActiveNavigation);

updateActiveNavigation();


// 4. Display a welcome message in the browser console

console.log("Digital Portfolio Builder Home Page Loaded Successfully!");
