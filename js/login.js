const loginForm = document.getElementById("loginForm");
const username = document.getElementById("username");
const password = document.getElementById("password");
const errorMsg = document.getElementById("errorMsg");
const togglePassword = document.getElementById("togglePassword");

/* Already logged in */
if (sessionStorage.getItem("isLoggedIn") === "true") {
    window.location.href = "index.html?page=dashboard";
}

/* Show / Hide Password */
togglePassword.addEventListener("click", () => {

    if (password.type === "password") {
        password.type = "text";
        togglePassword.classList.replace("fa-eye", "fa-eye-slash");
    } else {
        password.type = "password";
        togglePassword.classList.replace("fa-eye-slash", "fa-eye");
    }

});

/* Login */
loginForm.addEventListener("submit", function (e) {

    e.preventDefault();

    const user = username.value.trim();
    const pass = password.value.trim();

    if (!user || !pass) {
        errorMsg.textContent =
            "Username and Password are required";
        return;
    }

    if (
        user === "admin" &&
        pass === "admin123"
    ) {

        sessionStorage.setItem(
            "isLoggedIn",
            "true"
        );

        window.location.href =
            "index.html?page=dashboard";

    } else {

        errorMsg.textContent =
            "Invalid Username or Password";

    }

});