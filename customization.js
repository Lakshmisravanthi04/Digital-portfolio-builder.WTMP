
(function () {
    "use strict";

    // 1. GET ELEMENTS
    const output = document.getElementById("portfolioOutput");
    const accentColor = document.getElementById("accentColor");
    const backgroundColor = document.getElementById("backgroundColor");
    const textColor = document.getElementById("textColor");
    const fontStyle = document.getElementById("fontStyle");

    const toggles = document.querySelectorAll(".section-toggle");
    const saveButton = document.getElementById("saveCustomization");
    const resetButton = document.getElementById("resetCustomization");
    const message = document.getElementById("customizationMessage");

    const currentEmail =
        sessionStorage.getItem("demoUserEmail") || "guest";

    const storageKey = "customization_" + currentEmail;
    const templateKey = "selectedTemplate_" + currentEmail;

    let initialized = false;

    // 2. TEMPLATE DEFAULT SETTINGS
    function getDefaults() {
        const template = localStorage.getItem(templateKey) || "modern";

        const designs = {
            modern: {
                accent: "#1769aa",
                background: "#eef5ff",
                text: "#183153",
                font: "Arial, sans-serif"
            },
            minimal: {
                accent: "#222222",
                background: "#ffffff",
                text: "#222222",
                font: "Georgia, serif"
            },
            creative: {
                accent: "#7928ca",
                background: "#fff0f8",
                text: "#54205f",
                font: "Arial, sans-serif"
            }
        };

        return {
            ...(designs[template] || designs.modern),
            sections: {
                "About Me": true,
                "Education": true,
                "Technical Skills": true,
                "My Projects": true,
                "Certificates": true,
                "Contact Me": true
            }
        };
    }

    // 3. LOAD SAVED SETTINGS
    function loadSettings() {
        const defaults = getDefaults();

        try {
            const saved = JSON.parse(
                localStorage.getItem(storageKey) || "null"
            );

            if (!saved) return defaults;

            return {
                ...defaults,
                ...saved,
                sections: {
                    ...defaults.sections,
                    ...(saved.sections || {})
                }
            };
        } catch (error) {
            return defaults;
        }
    }

    let settings = loadSettings();

    // 4. APPLY DESIGN
    function applyDesign() {
        const portfolio = output.querySelector(".portfolio");

        if (!portfolio) return;

        portfolio.style.setProperty(
            "background-color",
            settings.background,
            "important"
        );

        portfolio.style.setProperty(
            "color",
            settings.text,
            "important"
        );

        portfolio.style.setProperty(
            "font-family",
            settings.font,
            "important"
        );

        // Apply selected text color
        portfolio.querySelectorAll(
            "p, h1, h3, h4, h5, h6, span, li, label, strong, em, small"
        ).forEach(element => {
            if (
                element.closest(".hero") ||
                element.matches("h2") ||
                element.closest(".skill-item") ||
                element.closest("a")
            ) {
                return;
            }

            element.style.setProperty(
                "color",
                settings.text,
                "important"
            );
        });

        // Hero section
        const hero = portfolio.querySelector(".hero");

        if (hero) {
            hero.style.setProperty(
                "background-color",
                settings.accent,
                "important"
            );

            hero.querySelectorAll("*").forEach(element => {
                element.style.setProperty(
                    "color",
                    "#ffffff",
                    "important"
                );
            });
        }

        // Section headings
        portfolio.querySelectorAll("h2").forEach(element => {
            element.style.setProperty(
                "color",
                settings.accent,
                "important"
            );
        });

        // Links
        portfolio.querySelectorAll("a").forEach(element => {
            element.style.setProperty(
                "color",
                settings.accent,
                "important"
            );
        });

        // Skill badges
        portfolio.querySelectorAll(".skill-item").forEach(element => {
            element.style.setProperty(
                "background-color",
                settings.accent,
                "important"
            );

            element.style.setProperty(
                "color",
                "#ffffff",
                "important"
            );
        });

        // Project and education cards
        portfolio.querySelectorAll(".item-card").forEach(element => {
            element.style.borderColor = settings.accent;
        });
    }

    // 5. SHOW / HIDE SECTIONS
    function applySections() {
        const portfolio = output.querySelector(".portfolio");

        if (!portfolio) return;

        portfolio.querySelectorAll("section").forEach(section => {
            const heading = section.querySelector("h2, h3");

            if (!heading) return;

            const sectionName = heading.textContent.trim();

            if (Object.prototype.hasOwnProperty.call(
                settings.sections,
                sectionName
            )) {
                section.style.display =
                    settings.sections[sectionName] ? "" : "none";
            }
        });
    }

    // 6. UPDATE INPUT CONTROLS
    function updateControls() {
        accentColor.value = settings.accent;
        backgroundColor.value = settings.background;
        textColor.value = settings.text;
        fontStyle.value = settings.font;

        toggles.forEach(toggle => {
            const name = toggle.dataset.section;
            toggle.checked = settings.sections[name] !== false;
        });
    }

    // 7. READ INPUT VALUES
    function readControls() {
        settings.accent = accentColor.value;
        settings.background = backgroundColor.value;
        settings.text = textColor.value;
        settings.font = fontStyle.value;

        toggles.forEach(toggle => {
            settings.sections[toggle.dataset.section] =
                toggle.checked;
        });
    }

    // 8. UPDATE PREVIEW
    function updatePreview() {
        readControls();
        applyDesign();
        applySections();

        message.textContent = "Preview updated successfully!";
        message.style.color = "green";
    }

    // 9. CONNECT INPUT EVENTS
    [
        accentColor,
        backgroundColor,
        textColor,
        fontStyle
    ].forEach(control => {
        control.addEventListener("input", updatePreview);
        control.addEventListener("change", updatePreview);
    });

    toggles.forEach(toggle => {
        toggle.addEventListener("change", updatePreview);
    });

    // 10. SAVE CUSTOMIZATION BUTTON
    saveButton.addEventListener("click", function () {
        readControls();

        try {
            localStorage.setItem(
                storageKey,
                JSON.stringify(settings)
            );

            applyDesign();
            applySections();

            message.textContent =
                "Customization saved successfully!";

            message.style.color = "green";

        } catch (error) {
            message.textContent =
                "Unable to save customization.";

            message.style.color = "red";
            console.error(error);
        }
    });

    // 11. RESET DESIGN BUTTON
    resetButton.addEventListener("click", function () {
        settings = getDefaults();

        localStorage.removeItem(storageKey);

        updateControls();
        applyDesign();
        applySections();

        message.textContent = "Design reset successfully!";
        message.style.color = "green";
    });

    // 12. INITIALIZE AFTER PORTFOLIO LOADS
    function initializeCustomization() {
        const portfolio = output.querySelector(".portfolio");

        if (!portfolio) return;

        if (!initialized) {
            updateControls();
            initialized = true;
        }

        applyDesign();
        applySections();
    }

    // Watch for dynamically generated portfolio
    const observer = new MutationObserver(function () {
        initializeCustomization();
    });

    observer.observe(output, {
        childList: true,
        subtree: true
    });

    // Check immediately too
    initializeCustomization();

})();
