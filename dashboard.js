// ===== dashboard.js : shows sample pit data (frontend only) =====

// 1. Page protection: if nobody logged in, go back to the login page
const user = JSON.parse(sessionStorage.getItem("loggedInUser"));
if (!user) {
  window.location.href = "index.html";
}
document.getElementById("userName").textContent = user.username;
document.getElementById("userRole").textContent = user.role;

// 2. Logout: remove the saved login and go to the login page
document.getElementById("logoutBtn").addEventListener("click", function () {
  sessionStorage.removeItem("loggedInUser");
  window.location.href = "index.html";
});

// 3. Limits taken from our PPT
const LOW = 75, FULL = 90, WET = 90, EVERY = 14;
const PH_MIN = 6.5, PH_MAX = 8.5;

// 4. The decision logic: same steps as the algorithm / flow chart
function checkPit(level, moisture, ph, days) {
  // Invalid readings -> FAULT
  if (isNaN(level) || isNaN(moisture) || isNaN(ph) || ph < 0 || ph > 14 ||
      level < 0 || level > 100 || moisture < 0 || moisture > 100) {
    return { status: "FAULT", action: "Alert worker" };
  }

  // Level status: RED / YELLOW / GREEN
  let status = "GREEN";
  if (level >= FULL) status = "RED";
  else if (level >= LOW) status = "YELLOW";

  // Is dosing needed?
  const needDose = ph < PH_MIN || ph > PH_MAX || days >= EVERY;

  let action;
  if (moisture > WET) action = "Leak alert, no dose";
  else if (needDose && level < FULL) action = "Dose given, timer reset";
  else if (level >= FULL) action = "Pit full, call worker";
  else action = "No dose needed";

  return { status: status, action: action };
}

// 5. Sample data (a real system would get this from the sensors)
const pits = [
  { id: "P-101", place: "Ward 1, House 4",  level: 40, moisture: 60, ph: 7.0, temp: 29, days: 6 },
  { id: "P-102", place: "Ward 1, House 9",  level: 78, moisture: 55, ph: 7.2, temp: 30, days: 10 },
  { id: "P-103", place: "Ward 2, House 2",  level: 92, moisture: 70, ph: 6.9, temp: 31, days: 12 },
  { id: "P-104", place: "Ward 2, House 7",  level: 35, moisture: 95, ph: 7.1, temp: 28, days: 3 },
  { id: "P-105", place: "Ward 3, House 1",  level: 50, moisture: 58, ph: 5.8, temp: 29, days: 15 },
  { id: "P-106", place: "Ward 3, House 5",  level: 20, moisture: 40, ph: 7.4, temp: 27, days: 2 }
];

// 6. Badge colour for each status
function badgeClass(status) {
  if (status === "GREEN") return "bg-success";
  if (status === "YELLOW") return "bg-warning text-dark";
  return "bg-danger";                       // RED and FAULT
}

// 7. Fill the table, the counters and the alert list
const tbody = document.getElementById("pitTable");
const alertList = document.getElementById("alertList");
let green = 0, yellow = 0, red = 0;

pits.forEach(function (p) {
  const result = checkPit(p.level, p.moisture, p.ph, p.days);

  if (result.status === "GREEN") green++;
  else if (result.status === "YELLOW") yellow++;
  else red++;

  tbody.innerHTML += "<tr>" +
    "<td>" + p.id + "</td><td>" + p.place + "</td><td>" + p.level + "</td>" +
    "<td>" + p.moisture + "</td><td>" + p.ph + "</td><td>" + p.temp + "</td>" +
    "<td>" + p.days + "</td>" +
    "<td><span class='badge " + badgeClass(result.status) + "'>" + result.status + "</span></td>" +
    "<td>" + result.action + "</td></tr>";

  // Alerts only for leak, full or fault
  if (p.moisture > WET || p.level >= FULL || result.status === "FAULT") {
    alertList.innerHTML += "<li class='list-group-item'><strong>" + p.id + "</strong> (" +
      p.place + "): " + result.action + "</li>";
  }
});

document.getElementById("countTotal").textContent = pits.length;
document.getElementById("countGreen").textContent = green;
document.getElementById("countYellow").textContent = yellow;
document.getElementById("countRed").textContent = red;
if (alertList.innerHTML === "") {
  alertList.innerHTML = "<li class='list-group-item'>No alerts.</li>";
}

// 8. "Run Check" form: user types values and sees the result
document.getElementById("checkForm").addEventListener("submit", function (event) {
  event.preventDefault();
  const level = parseFloat(document.getElementById("inLevel").value);
  const moisture = parseFloat(document.getElementById("inMoist").value);
  const ph = parseFloat(document.getElementById("inPh").value);
  const days = parseFloat(document.getElementById("inDays").value);

  const r = checkPit(level, moisture, ph, days);
  const box = document.getElementById("checkResult");
  box.textContent = "Status: " + r.status + "  |  Action: " + r.action;
  box.className = "alert mt-3 mb-0 " +
    (r.status === "GREEN" ? "alert-success" : r.status === "YELLOW" ? "alert-warning" : "alert-danger");
});
