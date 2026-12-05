
// ========================================
// DIGITAL PORTFOLIO BUILDER
// DYNAMIC PORTFOLIO GENERATOR
// MONGODB CONNECTED VERSION
// ========================================


// 1. LOGIN CHECK

if (!checkDemoLogin()) {
    throw new Error("Please login first.");
}


// 2. GET USER DETAILS

const currentEmail = sessionStorage.getItem("demoUserEmail");

const savedUser = JSON.parse(
    localStorage.getItem("demoProfile") || "null"
);

if (!savedUser || savedUser.email !== currentEmail) {
    logoutUser();
    throw new Error("Please login again.");
}


// 3. GET OUTPUT ELEMENT

const output = document.getElementById("portfolioOutput");

output.textContent = "Loading your portfolio...";


// 4. LOAD PORTFOLIO FROM MONGODB

async function loadPortfolio() {

    try {

        const response = await fetch(
            "http://127.0.0.1:5000/api/portfolios/" +
            encodeURIComponent(currentEmail)
        );

        const responseText = await response.text();

        let result;

        try {
            result = JSON.parse(responseText);
        } catch {
            throw new Error("Backend returned an invalid response.");
        }

        if (!response.ok) {
            throw new Error(
                result.message || "Unable to load portfolio."
            );
        }

        const dbPortfolio = result.portfolio;


        // Personal information from MongoDB.
        // Profile photo is retained from localStorage.

        const localPersonal = JSON.parse(
            localStorage.getItem("portfolio_" + currentEmail) || "null"
        ) || {};

        const personal = {
            ...localPersonal,
            ...(dbPortfolio.personal || {})
        };


        // Education and skills from MongoDB

        const education = {
            qualifications: dbPortfolio.education || [],
            skills: dbPortfolio.skills || []
        };


        // Projects and certificates from MongoDB

        const projects = {
            projects: dbPortfolio.projects || [],
            certificates: dbPortfolio.certificates || []
        };


        // 5. CHECK SELECTED TEMPLATE

        const template = localStorage.getItem(
            "selectedTemplate_" + currentEmail
        );

        const allowedTemplates = [
            "modern",
            "minimal",
            "creative"
        ];

        if (!allowedTemplates.includes(template)) {

            window.location.href = "templates.html";

            return;
        }


        // 6. HELPER FUNCTIONS

        function createElement(tag, className, content) {

            const element = document.createElement(tag);

            if (className) {
                element.className = className;
            }

            if (content !== undefined && content !== null) {
                element.textContent = content;
            }

            return element;
        }


        function createLink(url, label) {

            if (!url) return null;

            try {

                const parsed = new URL(url);

                if (!["http:", "https:"].includes(parsed.protocol)) {
                    return null;
                }

                const link = document.createElement("a");

                link.href = parsed.href;
                link.textContent = label;
                link.target = "_blank";
                link.rel = "noopener noreferrer";

                return link;

            } catch {

                return null;

            }
        }


        function createSection(title) {

            const section = createElement("section");

            section.appendChild(
                createElement("h2", "", title)
            );

            return section;
        }


        // 7. CREATE PORTFOLIO CONTAINER

        const portfolio = createElement(
            "div",
            "portfolio " + template
        );


        // 8. HERO SECTION

        const hero = createElement("section", "hero");

        if (personal.profilePhoto) {

            const photo = createElement("img", "profile-image");

            photo.src = personal.profilePhoto;
            photo.alt = "Profile photo";

            hero.appendChild(photo);

        } else {

            hero.appendChild(
                createElement("div", "profile-placeholder", "👤")
            );

        }


        const heroContent = createElement("div");

        heroContent.appendChild(
            createElement(
                "h1",
                "",
                personal.fullName || dbPortfolio.name || savedUser.name
            )
        );

        heroContent.appendChild(
            createElement(
                "h3",
                "",
                personal.professionalTitle || dbPortfolio.title || "Professional"
            )
        );

        heroContent.appendChild(
            createElement(
                "p",
                "",
                personal.careerObjective ||
                "Welcome to my professional portfolio."
            )
        );

        hero.appendChild(heroContent);

        portfolio.appendChild(hero);


        // 9. ABOUT ME SECTION

        const aboutSection = createSection("About Me");

        aboutSection.appendChild(
            createElement(
                "p",
                "",
                personal.aboutMe ||
                dbPortfolio.about ||
                "Add your introduction in Personal Information."
            )
        );

        portfolio.appendChild(aboutSection);


        // 10. EDUCATION SECTION

        const educationSection = createSection("Education");

        education.qualifications.forEach(function(item) {

            const card = createElement("div", "item-card");

            card.appendChild(
                createElement("h3", "", item.degree || "")
            );

            card.appendChild(
                createElement("p", "", item.institution || "")
            );

            card.appendChild(
                createElement(
                    "p",
                    "",
                    (item.startYear || "") + " - " + (item.endYear || "")
                )
            );

            card.appendChild(
                createElement("p", "", item.department || "")
            );

            card.appendChild(
                createElement("p", "", item.description || "")
            );

            educationSection.appendChild(card);

        });

        if (education.qualifications.length === 0) {

            educationSection.appendChild(
                createElement("p", "", "No education details added yet.")
            );

        }

        portfolio.appendChild(educationSection);


        // 11. SKILLS SECTION

        const skillsSection = createSection("Technical Skills");

        const skillList = createElement("div", "skill-list");

        education.skills.forEach(function(skill) {

            skillList.appendChild(
                createElement("span", "skill-item", skill)
            );

        });

        if (education.skills.length === 0) {

            skillList.appendChild(
                createElement("p", "", "No skills added yet.")
            );

        }

        skillsSection.appendChild(skillList);

        portfolio.appendChild(skillsSection);


        // 12. PROJECTS SECTION

        const projectSection = createSection("My Projects");

        projects.projects.forEach(function(item) {

            const card = createElement("div", "item-card");

            if (item.image) {

                const image = createElement("img");

                image.src = item.image;
                image.alt = item.title || "Project image";

                image.style.maxWidth = "100%";
                image.style.maxHeight = "180px";
                image.style.objectFit = "cover";

                card.appendChild(image);

            }

            card.appendChild(
                createElement("h3", "", item.title || "Project")
            );

            card.appendChild(
                createElement("p", "", item.description || "")
            );

            card.appendChild(
                createElement(
                    "p",
                    "",
                    "Technologies: " + (item.technologies || "")
                )
            );

            const github = createLink(item.github, "GitHub");

            const live = createLink(item.live, "Live Demo");

            if (github) card.appendChild(github);

            if (live) card.appendChild(live);

            projectSection.appendChild(card);

        });

        if (projects.projects.length === 0) {

            projectSection.appendChild(
                createElement("p", "", "No projects added yet.")
            );

        }

        portfolio.appendChild(projectSection);


        // 13. CERTIFICATES SECTION

        const certificateSection = createSection("Certificates");

        projects.certificates.forEach(function(item) {

            const card = createElement("div", "item-card");

            if (item.image) {

                const image = createElement("img");

                image.src = item.image;
                image.alt = item.name || "Certificate";

                image.style.maxWidth = "100%";
                image.style.maxHeight = "180px";
                image.style.objectFit = "contain";

                card.appendChild(image);

            }

            card.appendChild(
                createElement("h3", "", item.name || "Certificate")
            );

            card.appendChild(
                createElement("p", "", item.issuer || "")
            );

            card.appendChild(
                createElement("p", "", item.date || "Date not specified")
            );

            const verify = createLink(item.url, "Verify Certificate");

            if (verify) {
                card.appendChild(verify);
            }

            certificateSection.appendChild(card);

        });

        if (projects.certificates.length === 0) {

            certificateSection.appendChild(
                createElement("p", "", "No certificates added yet.")
            );

        }

        portfolio.appendChild(certificateSection);


        // 14. CONTACT SECTION

        const contactSection = createSection("Contact Me");

        const contactLinks = createElement("div", "contact-links");

        if (personal.personalEmail) {

            const emailLink = createElement("a");

            emailLink.href = "mailto:" + personal.personalEmail;

            emailLink.textContent = personal.personalEmail;

            contactLinks.appendChild(emailLink);

        }

        if (personal.phone) {

            contactLinks.appendChild(
                createElement("span", "", personal.phone)
            );

        }

        if (personal.location) {

            contactLinks.appendChild(
                createElement("span", "", personal.location)
            );

        }

        [
            ["linkedin", "LinkedIn"],
            ["github", "GitHub"],
            ["website", "Personal Website"]
        ].forEach(function(item) {

            const link = createLink(personal[item[0]], item[1]);

            if (link) {
                contactLinks.appendChild(link);
            }

        });

        contactSection.appendChild(contactLinks);

        portfolio.appendChild(contactSection);


        // 15. DISPLAY PORTFOLIO

        output.replaceChildren(portfolio);


        // 16. PRINT / SAVE AS PDF

        const printButton = document.getElementById("printPortfolio");

        if (printButton) {

            printButton.addEventListener("click", function() {
                window.print();
            });

        }

        console.log("Portfolio successfully loaded from MongoDB!");


    } catch (error) {

        console.error("Portfolio loading error:", error);

        output.textContent =
            "Unable to load portfolio: " + error.message;

    }

}


// 17. START PORTFOLIO LOADING

loadPortfolio();



