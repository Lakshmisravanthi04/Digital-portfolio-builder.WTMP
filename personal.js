
// ========================================
// DIGITAL PORTFOLIO BUILDER
// PERSONAL INFORMATION JAVASCRIPT
// ========================================


// 1. Check whether user is logged in

if (!checkDemoLogin()) {
    throw new Error("Please login before accessing this page.");
}


// 2. Get registered user details

const savedUser = JSON.parse(
    localStorage.getItem("demoProfile") || "null"
);

const currentEmail = sessionStorage.getItem("demoUserEmail");

if (!savedUser || savedUser.email !== currentEmail) {
    logoutUser();
}


// 3. Get form elements

const personalForm = document.getElementById("personalForm");

const photoInput = document.getElementById("profilePhoto");

const photoPreview = document.getElementById("photoPreview");

const personalMessage = document.getElementById("personalMessage");


// 4. Load previously saved personal information

const storageKey = "portfolio_" + currentEmail;

let personalData = JSON.parse(
    localStorage.getItem(storageKey) || "null"
);


// 5. Fill registered name and email

document.getElementById("fullName").value =
    personalData?.fullName || savedUser.name;

document.getElementById("personalEmail").value =
    personalData?.personalEmail || savedUser.email;


// 6. Load saved form details

if (personalData) {

    const fields = [
        "professionalTitle",
        "phone",
        "location",
        "careerObjective",
        "aboutMe",
        "linkedin",
        "github",
        "website"
    ];

    fields.forEach(function(field) {

        document.getElementById(field).value =
            personalData[field] || "";

    });

    if (personalData.profilePhoto) {

        photoPreview.innerHTML =
            `<img src="${personalData.profilePhoto}" alt="Profile photo preview">`;

    }
}


// 7. Upload and preview profile photo

photoInput.addEventListener("change", function() {

    const file = photoInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {

        alert("Please select an image file.");

        photoInput.value = "";

        return;
    }

    if (file.size > 2 * 1024 * 1024) {

        alert("Image size must be less than 2 MB.");

        photoInput.value = "";

        return;
    }

    const reader = new FileReader();

    reader.onload = function(event) {

        photoPreview.innerHTML =
            `<img src="${event.target.result}" alt="Profile photo preview">`;

    };

    reader.readAsDataURL(file);

});


// 8. Save personal information form

personalForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const profileData = {

        fullName: document.getElementById("fullName").value.trim(),

        professionalTitle: document.getElementById("professionalTitle").value.trim(),

        personalEmail: document.getElementById("personalEmail").value.trim(),

        phone: document.getElementById("phone").value.trim(),

        location: document.getElementById("location").value.trim(),

        careerObjective: document.getElementById("careerObjective").value.trim(),

        aboutMe: document.getElementById("aboutMe").value.trim(),

        linkedin: document.getElementById("linkedin").value.trim(),

        github: document.getElementById("github").value.trim(),

        website: document.getElementById("website").value.trim(),

        profilePhoto: personalData?.profilePhoto || ""

    };


    // Read selected profile photo

    const selectedFile = photoInput.files[0];

    if (selectedFile) {

        const reader = new FileReader();

        reader.onload = function(event) {

            profileData.profilePhoto = event.target.result;

            saveProfile(profileData);

        };

        reader.onerror = function() {

            personalMessage.textContent = "Unable to read profile photo.";

            personalMessage.style.color = "red";

        };

        reader.readAsDataURL(selectedFile);

    } else {

        saveProfile(profileData);

    }

});


// 9. Save profile to localStorage and MongoDB

async function saveProfile(profileData) {

    try {

        personalMessage.textContent = "Saving portfolio...";

        personalMessage.style.color = "blue";


        // Save complete personal information locally,
        // including the profile photo.

        localStorage.setItem(
            storageKey,
            JSON.stringify(profileData)
        );

        personalData = profileData;


        // Get education information

        const educationData = JSON.parse(
            localStorage.getItem("education_" + currentEmail) || "null"
        ) || {
            qualifications: [],
            skills: []
        };


        // Get projects and certificates

        const projectData = JSON.parse(
            localStorage.getItem("projects_" + currentEmail) || "null"
        ) || {
            projects: [],
            certificates: []
        };


        // Exclude Base64 profile photo from MongoDB request

        const personalForDatabase = { ...profileData };

        delete personalForDatabase.profilePhoto;


        // Prepare complete portfolio data

        const portfolioData = {

            name: profileData.fullName || savedUser.name,

            email: currentEmail,

            title: profileData.professionalTitle || "",

            about: profileData.aboutMe || "",

            personal: personalForDatabase,

            education: educationData.qualifications || [],

            skills: educationData.skills || [],

            projects: projectData.projects || [],

            certificates: projectData.certificates || []

        };


        // Send data to MongoDB through backend

        const response = await fetch(
            "http://127.0.0.1:5000/api/portfolios/" +
            encodeURIComponent(currentEmail),
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(portfolioData)
            }
        );


        // Read response safely

        const responseText = await response.text();

        let result;

        try {

            result = JSON.parse(responseText);

        } catch (parseError) {

            throw new Error(
                "Backend returned a non-JSON response. HTTP Status: " +
                response.status +
                ". Check the backend terminal."
            );

        }


        if (!response.ok) {

            throw new Error(
                result.message || "Database save failed. Status: " + response.status
            );

        }


        // Show success message

        personalMessage.textContent =
            "Personal information saved successfully to MongoDB!";

        personalMessage.style.color = "green";


        // Redirect after successful save

        setTimeout(function() {

            window.location.href = "dashboard.html";

        }, 1500);


    } catch (error) {

        console.error("Portfolio save error:", error);

        personalMessage.textContent =
            "Unable to save to MongoDB: " + error.message;

        personalMessage.style.color = "red";

    }

}
