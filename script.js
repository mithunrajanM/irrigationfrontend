// ---------------- CONFIG ----------------
const API_URL = "https://irrigation-backend-ygjn.onrender.com"; // Backend URL
const REFRESH_INTERVAL = 4000; // 4 seconds

// ---------------- ELEMENT REFERENCES ----------------
const soilValue = document.getElementById("soilValue");
const tempValue = document.getElementById("tempValue");
const humValue = document.getElementById("humValue");
const pumpValue = document.getElementById("pumpValue");
const lastUpdated = document.getElementById("lastUpdated");
const connectionStatus = document.getElementById("connectionStatus");
const statusText = connectionStatus.querySelector(".status-text");
const statusDot = connectionStatus.querySelector(".status-dot");

const pumpOnBtn = document.getElementById("pumpOnBtn");
const pumpOffBtn = document.getElementById("pumpOffBtn");

// ---------------- MAIN FETCH FUNCTION ----------------
async function fetchData() {
  try {
    const response = await fetch(`${API_URL}/data`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    // Update values
    soilValue.textContent = data.soil ?? "--";
    tempValue.textContent = data.temp ?? "--";
    humValue.textContent = data.hum ?? "--";
    pumpValue.textContent = data.pump ?? "--";

    // Update last updated time
    lastUpdated.textContent = new Date().toLocaleTimeString();

    // Update status
    setConnectionStatus(true);
  } catch (err) {
    console.error("Fetch error:", err);
    setConnectionStatus(false);
  }
}

// ---------------- CONTROL FUNCTIONS ----------------
async function controlPump(state) {
  try {
    // Disable buttons temporarily
    pumpOnBtn.disabled = true;
    pumpOffBtn.disabled = true;

    const res = await fetch(`${API_URL}/control?pump=${state}`, {
      method: "POST",
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const result = await res.json();
    showNotification(`✅ Pump turned ${state}`, "success");

    // Refresh data immediately
    await fetchData();
  } catch (err) {
    console.error("Pump control failed:", err);
    showNotification("❌ Failed to control pump!", "error");
  } finally {
    // Re-enable buttons
    pumpOnBtn.disabled = false;
    pumpOffBtn.disabled = false;
  }
}

// ---------------- UI HELPERS ----------------
function setConnectionStatus(connected) {
  if (connected) {
    connectionStatus.classList.remove("disconnected");
    connectionStatus.classList.add("connected");
    statusText.textContent = "Connected";
    statusDot.style.background = "#4caf50";
    statusDot.style.boxShadow = "0 0 8px #4caf50";
  } else {
    connectionStatus.classList.remove("connected");
    connectionStatus.classList.add("disconnected");
    statusText.textContent = "Disconnected";
    statusDot.style.background = "#f44336";
    statusDot.style.boxShadow = "0 0 8px #f44336";
  }
}

// ---------------- TOAST NOTIFICATION ----------------
function showNotification(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;

  Object.assign(toast.style, {
    position: "fixed",
    top: "20px",
    right: "20px",
    padding: "12px 20px",
    background: type === "success" ? "#4caf50" : "#f44336",
    color: "#fff",
    borderRadius: "6px",
    fontWeight: "600",
    boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
    opacity: "0",
    transform: "translateX(120%)",
    transition: "all 0.4s ease",
    zIndex: "9999",
  });

  document.body.appendChild(toast);

  // Animate in
  setTimeout(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateX(0)";
  }, 100);

  // Remove after 3 seconds
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(120%)";
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

// ---------------- INITIALIZATION ----------------
function initDashboard() {
  // Fetch immediately
  fetchData();

  // Repeat fetch
  setInterval(fetchData, REFRESH_INTERVAL);

  // Button events
  pumpOnBtn.addEventListener("click", () => controlPump("ON"));
  pumpOffBtn.addEventListener("click", () => controlPump("OFF"));
}

// ---------------- RUN ON LOAD ----------------
window.addEventListener("load", initDashboard);
