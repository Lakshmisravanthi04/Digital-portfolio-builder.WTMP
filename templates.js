
// ========================================
// DIGITAL PORTFOLIO BUILDER
// TEMPLATE SELECTION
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
}


// 3. USER-SPECIFIC TEMPLATE STORAGE

const templateKey = "selectedTemplate_" + currentEmail;


// 4. GET ELEMENTS

const templateButtons = document.querySelectorAll(".select-template");

const selectionMessage = document.getElementById("selectionMessage");


// 5. DISPLAY PREVIOUS SELECTION

const previousTemplate = localStorage.getItem(templateKey);

if (previousTemplate) {

    templateButtons.forEach(function(button) {

        if (button.dataset.template === previousTemplate) {

            button.textContent = "Selected Template";

            button.classList.remove("btn-primary");

            button.classList.add("btn-success");

        }

    });

}


// 6. SELECT TEMPLATE

templateButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const selectedTemplate = button.dataset.template;

        const allowedTemplates = [
            "modern",
            "minimal",
            "creative"
        ];

        if (!allowedTemplates.includes(selectedTemplate)) {
            return;
        }

        localStorage.setItem(templateKey, selectedTemplate);


        // Update buttons

        templateButtons.forEach(function(item) {

            item.textContent = "Choose Template";

            item.classList.remove("btn-success");

            item.classList.add("btn-primary");

        });


        button.textContent = "Selected Template";

        button.classList.remove("btn-primary");

        button.classList.add("btn-success");


        selectionMessage.textContent =
            "Template selected successfully!";

        selectionMessage.style.color = "green";


        // Go to preview

        setTimeout(function() {

            window.location.href = "preview.html";

        }, 800);

    });

});
