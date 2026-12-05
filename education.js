
// ========================================
// DIGITAL PORTFOLIO BUILDER
// EDUCATION AND SKILLS JAVASCRIPT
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


// 3. GET FORM ELEMENTS

const educationForm = document.getElementById("educationForm");
const educationList = document.getElementById("educationList");

const skillInput = document.getElementById("skillInput");
const addSkillButton = document.getElementById("addSkill");
const skillsList = document.getElementById("skillsList");

const saveEducationButton = document.getElementById("saveEducation");
const educationMessage = document.getElementById("educationMessage");


// 4. USER-SPECIFIC STORAGE

const storageKey = "education_" + currentEmail;


// 5. LOAD EXISTING DATA

let educationData = JSON.parse(
    localStorage.getItem(storageKey) || "null"
) || {
    qualifications: [],
    skills: []
};

// Ensure the expected arrays exist
educationData.qualifications = educationData.qualifications || [];
educationData.skills = educationData.skills || [];


// 6. SAVE DATA LOCALLY

function saveEducationData() {
    localStorage.setItem(
        storageKey,
        JSON.stringify(educationData)
    );
}


// 7. DISPLAY EDUCATION

function displayEducation() {

    educationList.replaceChildren();

    if (educationData.qualifications.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-message";
        emptyMessage.textContent =
            "No educational qualifications added yet.";

        educationList.appendChild(emptyMessage);
        return;
    }

    educationData.qualifications.forEach(function(item, index) {

        const card = document.createElement("div");
        card.className = "education-card";

        const heading = document.createElement("h5");
        heading.textContent = item.degree;

        const institution = document.createElement("p");
        institution.textContent = item.institution;

        const department = document.createElement("p");
        department.textContent = item.department || "";

        const years = document.createElement("p");
        years.textContent =
            (item.startYear || "") + " - " + (item.endYear || "");

        const description = document.createElement("p");
        description.textContent = item.description || "";

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "btn btn-danger btn-sm";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            educationData.qualifications.splice(index, 1);
            saveEducationData();
            displayEducation();
        });

        card.appendChild(heading);
        card.appendChild(institution);
        card.appendChild(department);
        card.appendChild(years);
        card.appendChild(description);
        card.appendChild(deleteButton);

        educationList.appendChild(card);
    });
}


// 8. ADD EDUCATION

educationForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const degree = document.getElementById("degree").value.trim();
    const institution = document.getElementById("institution").value.trim();

    const startYear = document.getElementById("startYear").value;
    const endYear = document.getElementById("endYear").value;

    if (!degree || !institution) {
        educationMessage.textContent =
            "Please enter degree and institution.";
        educationMessage.style.color = "red";
        return;
    }

    if (startYear && endYear && Number(endYear) < Number(startYear)) {
        educationMessage.textContent =
            "Graduation year cannot be earlier than start year.";
        educationMessage.style.color = "red";
        return;
    }

    const qualification = {
        degree: degree,
        institution: institution,
        department: document.getElementById("department").value.trim(),
        startYear: startYear,
        endYear: endYear,
        description: document.getElementById("educationDescription").value.trim()
    };

    educationData.qualifications.push(qualification);

    saveEducationData();
    displayEducation();

    educationForm.reset();

    educationMessage.textContent =
        "Education added successfully!";
    educationMessage.style.color = "green";
});


// 9. DISPLAY SKILLS

function displaySkills() {

    skillsList.replaceChildren();

    if (educationData.skills.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-message";
        emptyMessage.textContent = "No skills added yet.";

        skillsList.appendChild(emptyMessage);
        return;
    }

    educationData.skills.forEach(function(skill, index) {

        const skillItem = document.createElement("span");
        skillItem.className = "skill-item";
        skillItem.textContent = skill + " ";

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "btn btn-sm btn-danger";
        deleteButton.textContent = "×";

        deleteButton.addEventListener("click", function() {
            educationData.skills.splice(index, 1);
            saveEducationData();
            displaySkills();
        });

        skillItem.appendChild(deleteButton);
        skillsList.appendChild(skillItem);
    });
}


// 10. ADD SKILL

addSkillButton.addEventListener("click", function() {

    const skill = skillInput.value.trim();

    if (!skill) {
        educationMessage.textContent = "Please enter a skill.";
        educationMessage.style.color = "red";
        return;
    }

    const alreadyExists = educationData.skills.some(function(item) {
        return item.toLowerCase() === skill.toLowerCase();
    });

    if (alreadyExists) {
        educationMessage.textContent = "This skill is already added.";
        educationMessage.style.color = "red";
        return;
    }

    educationData.skills.push(skill);

    saveEducationData();
    displaySkills();

    skillInput.value = "";

    educationMessage.textContent = "Skill added successfully!";
    educationMessage.style.color = "green";
});


// 11. SAVE EDUCATION AND SKILLS TO MONGODB

async function saveToMongoDB() {

    // Get existing portfolio first to preserve other saved sections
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

    // Preserve existing portfolio information
    const payload = {
        name: existingPortfolio.name || savedUser.name || "",
        email: currentEmail,
        title: existingPortfolio.title || "",
        about: existingPortfolio.about || "",
        personal: existingPortfolio.personal || {},
        education: educationData.qualifications,
        skills: educationData.skills,
        projects: existingPortfolio.projects || [],
        certificates: existingPortfolio.certificates || []
    };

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
        throw new Error(result.message || "MongoDB save failed.");
    }

    return result;
}


// 12. SAVE AND CONTINUE

saveEducationButton.addEventListener("click", async function() {

    try {

        saveEducationButton.disabled = true;
        educationMessage.textContent = "Saving to MongoDB...";
        educationMessage.style.color = "blue";

        saveEducationData();

        await saveToMongoDB();

        educationMessage.textContent =
            "Education and skills saved successfully to MongoDB!";

        educationMessage.style.color = "green";

        setTimeout(function() {
            window.location.href = "projects.html";
        }, 1000);

    } catch (error) {

        console.error("Education save error:", error);

        educationMessage.textContent =
            "Unable to save to MongoDB: " + error.message;

        educationMessage.style.color = "red";

        saveEducationButton.disabled = false;
    }
});


// 13. INITIAL DISPLAY

displayEducation();
displaySkills();
