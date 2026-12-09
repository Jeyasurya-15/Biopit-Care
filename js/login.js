// ===== login.js : handles the login page (frontend only, no server) =====

// 1. Demo users stored in a simple array (a real system would use a database)
const users = [
  { username: "household1", password: "Home@1234",         role: "household" },
  { username: "worker1",    password: "Worker@2026",       role: "worker" },
  { username: "admin",      password: "Admin@Panchayat26", role: "admin" }
];

// 2. Minimum password strength needed for each role (higher role = stricter)
//    Strength levels: 1 = Weak, 2 = Medium, 3 = Strong, 4 = Very Strong
const requiredLevel = { household: 2, worker: 3, admin: 4 };
const levelNames = ["-", "Weak", "Medium", "Strong", "Very Strong"];

// Get the HTML elements we need
const form = document.getElementById("loginForm");
const roleSelect = document.getElementById("role");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const strengthBar = document.getElementById("strengthBar");
const strengthText = document.getElementById("strengthText");
const requiredText = document.getElementById("requiredText");
const messageBox = document.getElementById("message");

// 3. Check the password against 6 simple rules
function checkRules(pwd) {
  return {
    len8:    pwd.length >= 8,
    lower:   /[a-z]/.test(pwd),
    upper:   /[A-Z]/.test(pwd),
    digit:   /[0-9]/.test(pwd),
    special: /[^A-Za-z0-9]/.test(pwd),
    len12:   pwd.length >= 12
  };
}

// 4. Convert the rules into a strength level (1 to 4)
//    Score = number of rules passed (0 to 6)
function getStrengthLevel(pwd) {
  if (pwd.length === 0) return 0;
  const rules = checkRules(pwd);
  const score = Object.values(rules).filter(Boolean).length;
  if (score <= 2) return 1;   // Weak
  if (score <= 4) return 2;   // Medium
  if (score === 5) return 3;  // Strong
  return 4;                   // Very Strong (all 6 rules)
}

// 5. Update the checklist, bar and text while the user types
function updateStrengthUI() {
  const pwd = passwordInput.value;
  const rules = checkRules(pwd);
  const level = getStrengthLevel(pwd);

  // tick or cross for every rule
  for (const name in rules) {
    const li = document.getElementById("r-" + name);
    const text = li.textContent.substring(2);           // remove old symbol
    li.innerHTML = (rules[name] ? "&#10003; " : "&#10007; ") + text;
    li.className = rules[name] ? "text-success" : "text-danger";
  }

  // bar width and colour
  const colours = ["bg-secondary", "bg-danger", "bg-warning", "bg-info", "bg-success"];
  strengthBar.style.width = (level * 25) + "%";
  strengthBar.className = "progress-bar " + colours[level];
  strengthText.textContent = levelNames[level];
  requiredText.textContent = levelNames[requiredLevel[roleSelect.value]];
}

// 6. Show a message (type = "danger" or "success")
function showMessage(text, type) {
  messageBox.textContent = text;
  messageBox.className = "alert alert-" + type;
}

// 7. Run when the Login button is pressed
form.addEventListener("submit", function (event) {
  event.preventDefault();                       // stop the page from reloading

  const role = roleSelect.value;
  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  // Check A: empty fields
  if (username === "" || password === "") {
    showMessage("Please enter both username and password.", "danger");
    return;
  }

  // Check B: password strength for the selected role
  const level = getStrengthLevel(password);
  if (level < requiredLevel[role]) {
    showMessage("Password is too weak for this role. Required: " +
                levelNames[requiredLevel[role]] + ", yours: " + levelNames[level] + ".", "danger");
    return;
  }

  // Check C: username + password + role must match a user
  const found = users.find(u => u.username === username &&
                                u.password === password && u.role === role);
  if (!found) {
    showMessage("Invalid username, password or role.", "danger");
    return;
  }

  // Success: remember the login in sessionStorage and open the dashboard
  sessionStorage.setItem("loggedInUser", JSON.stringify({ username: found.username, role: found.role }));
  if (document.getElementById("remember").checked) {
    localStorage.setItem("savedUsername", username);
  } else {
    localStorage.removeItem("savedUsername");
  }
  showMessage("Login successful! Opening dashboard...", "success");
  setTimeout(function () { window.location.href = "dashboard.html"; }, 800);
});

// 8. Show / hide password button
document.getElementById("togglePwd").addEventListener("click", function () {
  const hidden = passwordInput.type === "password";
  passwordInput.type = hidden ? "text" : "password";
  this.textContent = hidden ? "Hide" : "Show";
});

// 9. Update the meter when typing or when the role changes
passwordInput.addEventListener("input", updateStrengthUI);
roleSelect.addEventListener("change", updateStrengthUI);

// 10. Fill the saved username (Remember me) and draw the meter once
const saved = localStorage.getItem("savedUsername");
if (saved) {
  usernameInput.value = saved;
  document.getElementById("remember").checked = true;
}
updateStrengthUI();
