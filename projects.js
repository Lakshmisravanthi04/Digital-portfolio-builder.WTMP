
// ========================================
// DIGITAL PORTFOLIO BUILDER
// PROJECTS AND CERTIFICATES
// LOCAL STORAGE + MONGODB
// ========================================


// 1. CHECK LOGIN

if (!checkDemoLogin()) {
    throw new Error("Please login first.");
}


// 2. GET CURRENT USER

const currentEmail = sessionStorage.getItem("demoUserEmail");

const savedUser = JSON.parse(
    localStorage.getItem("demoProfile") || "null"
);

if (!savedUser || savedUser.email !== currentEmail) {
    logoutUser();
    throw new Error("Invalid user session.");
}


// 3. USER STORAGE

const projectsKey = "projects_" + currentEmail;


// 4. LOAD EXISTING DATA

let portfolioItems = JSON.parse(
    localStorage.getItem(projectsKey) || "null"
) || {
    projects: [],
    certificates: []
};

portfolioItems.projects = portfolioItems.projects || [];
portfolioItems.certificates = portfolioItems.certificates || [];


// 5. GET ELEMENTS

const projectForm = document.getElementById("projectForm");
const certificateForm = document.getElementById("certificateForm");

const projectList = document.getElementById("projectList");
const certificateList = document.getElementById("certificateList");

const statusMessage = document.getElementById("statusMessage");


// 6. SAVE DATA LOCALLY

function savePortfolioItems() {
    try {
        localStorage.setItem(
            projectsKey,
            JSON.stringify(portfolioItems)
        );
        return true;
    } catch (error) {
        showMessage(
            "Unable to save. Browser storage may be full.",
            "red"
        );
        return false;
    }
}


// 7. SHOW MESSAGE

function showMessage(message, color) {
    statusMessage.textContent = message;
    statusMessage.style.color = color;
}


// 8. SAVE PROJECTS AND CERTIFICATES TO MONGODB

async function saveToMongoDB() {

    // Get existing portfolio information
    const getResponse = await fetch(
        "http://127.0.0.1:5000/api/portfolios/" +
        encodeURIComponent(currentEmail)
    );

    let existingPortfolio = {};

    if (getResponse.ok) {
        const result = await getResponse.json();
        existingPortfolio = result.portfolio || {};
    } else if (getResponse.status !== 404) {
        throw new Error("Unable to retrieve existing portfolio.");
    }

    // Preserve personal information and education
    const payload = {
        name: existingPortfolio.name || savedUser.name || "",
        email: currentEmail,
        title: existingPortfolio.title || "",
        about: existingPortfolio.about || "",
        personal: existingPortfolio.personal || {},
        education: existingPortfolio.education || [],
        skills: existingPortfolio.skills || [],
        projects: portfolioItems.projects,
        certificates: portfolioItems.certificates
    };

    // Send updated data to MongoDB
    const response = await fetch(
        "http://127.0.0.1:5000/api/portfolios/" +
        encodeURIComponent(currentEmail),
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.message || "Unable to save to MongoDB."
        );
    }

    return result;
}


// 9. IMAGE UPLOAD FUNCTION

function readImage(file) {

    return new Promise(function(resolve, reject) {

        if (!file) {
            resolve("");
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            reject(
                new Error("Please upload JPG, PNG or WEBP images.")
            );
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            reject(
                new Error("Image must be smaller than 2 MB.")
            );
            return;
        }

        const reader = new FileReader();

        reader.onload = function() {
            resolve(reader.result);
        };

        reader.onerror = function() {
            reject(new Error("Unable to read image."));
        };

        reader.readAsDataURL(file);
    });
}


// 10. IMAGE PREVIEW

function setupPreview(inputId, previewId) {

    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);

    input.addEventListener("change", async function() {

        const file = input.files[0];

        if (!file) {
            preview.hidden = true;
            return;
        }

        try {
            const image = await readImage(file);

            preview.src = image;
            preview.hidden = false;

        } catch (error) {
            alert(error.message);

            input.value = "";
            preview.hidden = true;
        }
    });
}


setupPreview("projectImage", "projectPreview");
setupPreview("certificateImage", "certificatePreview");


// 11. SAFE LINK CREATION

function createSafeLink(url, label) {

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
        link.className = "btn btn-sm btn-outline-primary";

        return link;

    } catch {
        return null;
    }
}


// 12. DISPLAY PROJECTS

function displayProjects() {

    projectList.replaceChildren();

    if (portfolioItems.projects.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty-message";
        empty.textContent = "No projects added yet.";

        projectList.appendChild(empty);
        return;
    }

    portfolioItems.projects.forEach(function(project, index) {

        const card = document.createElement("article");
        card.className = "project-card";

        if (project.image) {
            const image = document.createElement("img");

            image.src = project.image;
            image.alt = project.title;
            image.className = "card-image";

            card.appendChild(image);
        }

        const title = document.createElement("h3");
        title.textContent = project.title;

        const technologies = document.createElement("p");
        technologies.textContent =
            "Technologies: " + project.technologies;

        const description = document.createElement("p");
        description.textContent = project.description;

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const github = createSafeLink(project.github, "GitHub");
        const live = createSafeLink(project.live, "Live Demo");

        if (github) actions.appendChild(github);
        if (live) actions.appendChild(live);

        const remove = document.createElement("button");

        remove.type = "button";
        remove.className = "btn btn-sm btn-outline-danger";
        remove.textContent = "Delete";

        remove.addEventListener("click", async function() {

            if (!confirm("Delete this project?")) return;

            const deletedProject =
                portfolioItems.projects.splice(index, 1)[0];

            savePortfolioItems();
            displayProjects();

            try {
                await saveToMongoDB();
                showMessage(
                    "Project deleted successfully!",
                    "green"
                );
            } catch (error) {
                portfolioItems.projects.splice(index, 0, deletedProject);
                savePortfolioItems();
                displayProjects();

                showMessage(error.message, "red");
            }
        });

        actions.appendChild(remove);

        card.appendChild(title);
        card.appendChild(technologies);
        card.appendChild(description);
        card.appendChild(actions);

        projectList.appendChild(card);
    });
}


// 13. ADD PROJECT

projectForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    try {

        const image = await readImage(
            document.getElementById("projectImage").files[0]
        );

        const project = {
            id: Date.now().toString(),
            title: document.getElementById("projectTitle").value.trim(),
            technologies: document.getElementById("technologies").value.trim(),
            description: document.getElementById("projectDescription").value.trim(),
            github: document.getElementById("githubURL").value.trim(),
            live: document.getElementById("liveURL").value.trim(),
            image: image
        };

        if (
            !project.title ||
            !project.technologies ||
            !project.description
        ) {
            showMessage(
                "Please complete all required fields.",
                "red"
            );
            return;
        }

        portfolioItems.projects.push(project);

        if (!savePortfolioItems()) {
            portfolioItems.projects.pop();
            return;
        }

        projectForm.reset();
        document.getElementById("projectPreview").hidden = true;

        displayProjects();

        showMessage("Saving project to MongoDB...", "blue");

        await saveToMongoDB();

        showMessage(
            "Project added and saved to MongoDB successfully!",
            "green"
        );

    } catch (error) {

        console.error("Project save error:", error);

        showMessage(
            "Project save error: " + error.message,
            "red"
        );
    }
});


// 14. DISPLAY CERTIFICATES

function displayCertificates() {

    certificateList.replaceChildren();

    if (portfolioItems.certificates.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty-message";
        empty.textContent = "No certificates added yet.";

        certificateList.appendChild(empty);
        return;
    }

    portfolioItems.certificates.forEach(function(certificate, index) {

        const card = document.createElement("article");
        card.className = "certificate-card";

        if (certificate.image) {
            const image = document.createElement("img");

            image.src = certificate.image;
            image.alt = certificate.name;
            image.className = "card-image";

            card.appendChild(image);
        }

        const title = document.createElement("h3");
        title.textContent = certificate.name;

        const issuer = document.createElement("p");
        issuer.textContent = "Issued by: " + certificate.issuer;

        const date = document.createElement("p");
        date.textContent =
            "Issue date: " + (certificate.date || "Not specified");

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const verification = createSafeLink(
            certificate.url,
            "Verify Certificate"
        );

        if (verification) {
            actions.appendChild(verification);
        }

        const remove = document.createElement("button");

        remove.type = "button";
        remove.className = "btn btn-sm btn-outline-danger";
        remove.textContent = "Delete";

        remove.addEventListener("click", async function() {

            if (!confirm("Delete this certificate?")) return;

            const deletedCertificate =
                portfolioItems.certificates.splice(index, 1)[0];

            savePortfolioItems();
            displayCertificates();

            try {
                await saveToMongoDB();

                showMessage(
                    "Certificate deleted successfully!",
                    "green"
                );

            } catch (error) {

                portfolioItems.certificates.splice(
                    index,
                    0,
                    deletedCertificate
                );

                savePortfolioItems();
                displayCertificates();

                showMessage(error.message, "red");
            }
        });

        actions.appendChild(remove);

        card.appendChild(title);
        card.appendChild(issuer);
        card.appendChild(date);
        card.appendChild(actions);

        certificateList.appendChild(card);
    });
}


// 15. ADD CERTIFICATE

certificateForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    try {

        const image = await readImage(
            document.getElementById("certificateImage").files[0]
        );

        const certificate = {
            id: Date.now().toString(),
            name: document.getElementById("certificateName").value.trim(),
            issuer: document.getElementById("issuer").value.trim(),
            date: document.getElementById("issueDate").value,
            url: document.getElementById("certificateURL").value.trim(),
            image: image
        };

        if (!certificate.name || !certificate.issuer) {

            showMessage(
                "Enter certificate name and issuing organization.",
                "red"
            );

            return;
        }

        portfolioItems.certificates.push(certificate);

        if (!savePortfolioItems()) {
            portfolioItems.certificates.pop();
            return;
        }

        certificateForm.reset();

        document.getElementById("certificatePreview").hidden = true;

        displayCertificates();

        showMessage("Saving certificate to MongoDB...", "blue");

        await saveToMongoDB();

        showMessage(
            "Certificate added and saved to MongoDB successfully!",
            "green"
        );

    } catch (error) {

        console.error("Certificate save error:", error);

        showMessage(
            "Certificate save error: " + error.message,
            "red"
        );
    }
});


// 16. SAVE AND CONTINUE

document.getElementById("saveContinue").addEventListener(
    "click",
    async function() {

        const button = document.getElementById("saveContinue");

        try {

            button.disabled = true;

            showMessage(
                "Saving projects and certificates to MongoDB...",
                "blue"
            );

            savePortfolioItems();

            await saveToMongoDB();

            showMessage(
                "Projects and certificates saved successfully!",
                "green"
            );

            setTimeout(function() {
                window.location.href = "dashboard.html";
            }, 1200);

        } catch (error) {

            console.error("Portfolio save error:", error);

            showMessage(
                "Unable to save to MongoDB: " + error.message,
                "red"
            );

            button.disabled = false;
        }
    }
);


// 17. INITIAL DISPLAY

displayProjects();
displayCertificates();
