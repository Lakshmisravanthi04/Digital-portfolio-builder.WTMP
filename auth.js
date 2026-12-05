const registerForm = document.getElementById("registerForm");

function showAuthError(messageElement, error) {
    messageElement.textContent = error instanceof TypeError
        ? "Cannot reach the backend at http://localhost:5000. Start the backend and confirm MongoDB connects."
        : error.message;
    messageElement.style.color = "red";
}

if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const name = document.getElementById("registerName").value.trim();
        const email = document.getElementById("registerEmail").value.trim();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const message = document.getElementById("registerMessage");

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match!";
            message.style.color = "red";
            return;
        }

        try {
            const response = await fetch(
                "http://localhost:5000/api/auth/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed");
            }

            message.textContent = "Registration successful! Please login.";
            message.style.color = "green";

            registerForm.reset();

        } catch (error) {
            showAuthError(message, error);
        }
    });
}
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;
        const message = document.getElementById("loginMessage");

        try {
            const response = await fetch(
                "http://localhost:5000/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed");
            }

            sessionStorage.setItem("demoLoggedIn", "true");
            sessionStorage.setItem("demoUserEmail", data.user.email);
            sessionStorage.setItem("demoUserName", data.user.name);
            localStorage.setItem("demoProfile", JSON.stringify(data.user));

            message.textContent = "Login successful!";
            message.style.color = "green";

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 800);

        } catch (error) {
            showAuthError(message, error);
        }
    });
}

// Login protection
function checkDemoLogin() {
    if (sessionStorage.getItem("demoLoggedIn") !== "true") {
        window.location.href = "login.html";
        return false;
    }
    return true;
}

// Logout
function logoutUser() {
    sessionStorage.clear();
    window.location.href = "login.html";
}