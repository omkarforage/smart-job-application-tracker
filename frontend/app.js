const API = "/api";
let token = localStorage.getItem("careertrack_token");
let currentUser = null;
let registerMode = false;
const $ = (id) => document.getElementById(id);

async function request(path, options = {}) {
  const headers = {"Content-Type":"application/json", ...(options.headers || {})};
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API}${path}`, {...options, headers});
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = Array.isArray(data.detail)
      ? data.detail.map(item => item.msg).join("; ")
      : data.detail;
    throw new Error(detail || "Something went wrong");
  }
  return data;
}

function showAuth(message = "") {
  $("authView").classList.remove("hidden");
  $("appView").classList.add("hidden");
  $("authMessage").textContent = message;
}
function showApp() {
  $("authView").classList.add("hidden");
  $("appView").classList.remove("hidden");
  $("sideName").textContent = currentUser.full_name;
  $("avatar").textContent = currentUser.full_name.charAt(0).toUpperCase();
  $("greeting").textContent = `Welcome, ${currentUser.full_name.split(" ")[0]}`;
  refreshDashboard();
}
function setMode(isRegister) {
  registerMode = isRegister;
  $("nameLabel").classList.toggle("hidden", !isRegister);
  $("loginTab").classList.toggle("active", !isRegister);
  $("registerTab").classList.toggle("active", isRegister);
  $("authSubmit").textContent = isRegister ? "Create account" : "Login";
  $("password").autocomplete = isRegister ? "new-password" : "current-password";
  $("fullName").required = isRegister;
  $("fullName").value = "";
  $("authMessage").textContent = "";
}
$("loginTab").onclick = () => setMode(false);
$("registerTab").onclick = () => setMode(true);

function validateAuthForm() {
  const name = $("fullName").value.trim();
  const email = $("email").value.trim();
  const password = $("password").value;

  if (registerMode) {
    // Allow Unicode letters, spaces, hyphens, apostrophes and periods.
    const namePattern = /^[\p{L}]+(?:[ .'-][\p{L}]+)*$/u;
    if (name.length < 2 || name.length > 50 || !namePattern.test(name)) {
      $("authMessage").textContent = "Full name must be 2–50 characters and contain only letters, spaces, hyphens, apostrophes or periods.";
      $("fullName").focus();
      return false;
    }
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    $("authMessage").textContent = "Please enter a valid email address.";
    $("email").focus();
    return false;
  }

  if (password.length < 8 || password.length > 128) {
    $("authMessage").textContent = "Password must be between 8 and 128 characters.";
    $("password").focus();
    return false;
  }

  return true;
}

$("authForm").onsubmit = async (event) => {
  event.preventDefault();
  $("authMessage").textContent = "";
  if (!validateAuthForm()) return;
  try {
    if (registerMode) {
      await request("/auth/register", {method:"POST", body:JSON.stringify({
        full_name:$("fullName").value.trim(), email:$("email").value.trim(), password:$("password").value
      })});
    }
    const result = await request("/auth/login", {method:"POST", body:JSON.stringify({
      email:$("email").value.trim(), password:$("password").value
    })});
    token = result.access_token;
    currentUser = result.user;
    localStorage.setItem("careertrack_token", token);
    showApp();
  } catch (error) { $("authMessage").textContent = error.message; }
};

$("logoutBtn").onclick = () => {
  token = null; currentUser = null; localStorage.removeItem("careertrack_token"); showAuth();
};

async function refreshDashboard() {
  try {
    const [stats, items] = await Promise.all([request("/applications/stats"), loadApplications()]);
    $("totalStat").textContent = stats.total;
    $("interviewStat").textContent = stats.interviews;
    $("selectedStat").textContent = stats.selected;
    $("rejectedStat").textContent = stats.rejected;
    renderApplications(items);
  } catch (error) {
    if (error.message.toLowerCase().includes("token") || error.message.toLowerCase().includes("auth")) {
      token = null; localStorage.removeItem("careertrack_token"); showAuth("Please log in again.");
    } else alert(error.message);
  }
}
async function loadApplications() {
  const params = new URLSearchParams();
  if ($("searchInput").value.trim()) params.set("search", $("searchInput").value.trim());
  if ($("statusFilter").value) params.set("status", $("statusFilter").value);
  return request(`/applications?${params.toString()}`);
}
function renderApplications(items) {
  const tbody = $("applicationRows");
  if (!items.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty">No applications found. Add your first opportunity.</td></tr>';
    return;
  }
  tbody.innerHTML = items.map(item => `
    <tr>
      <td><strong>${escapeHtml(item.company_name)}</strong><small>${escapeHtml(item.job_title)}</small></td>
      <td>${escapeHtml(item.location || "—")}</td>
      <td>${escapeHtml(item.applied_date)}</td>
      <td><span class="status ${item.status.replace(" ","-")}">${escapeHtml(item.status)}</span></td>
      <td><button class="action-btn" data-edit="${item.id}">Edit</button><button class="action-btn delete" data-delete="${item.id}">Delete</button></td>
    </tr>`).join("");
  tbody.querySelectorAll("[data-edit]").forEach(btn => btn.onclick = () => editApplication(Number(btn.dataset.edit)));
  tbody.querySelectorAll("[data-delete]").forEach(btn => btn.onclick = () => deleteApplication(Number(btn.dataset.delete)));
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));
}
let searchTimer;
$("searchInput").addEventListener("input", () => {
  clearTimeout(searchTimer); searchTimer = setTimeout(refreshDashboard, 250);
});
$("statusFilter").onchange = refreshDashboard;

function openModal(item = null) {
  $("applicationForm").reset();
  $("applicationId").value = item?.id || "";
  $("modalTitle").textContent = item ? "Edit application" : "Add application";
  $("companyName").value = item?.company_name || "";
  $("jobTitle").value = item?.job_title || "";
  $("location").value = item?.location || "";
  $("jobType").value = item?.job_type || "";
  $("appStatus").value = item?.status || "Applied";
  $("appliedDate").value = item?.applied_date || new Date().toISOString().slice(0,10);
  $("interviewDate").value = item?.interview_date || "";
  $("jobUrl").value = item?.job_url || "";
  $("notes").value = item?.notes || "";
  $("formMessage").textContent = "";
  $("modal").classList.remove("hidden");
}
function closeModal() { $("modal").classList.add("hidden"); }
$("addBtn").onclick = $("addTopBtn").onclick = () => openModal();
$("closeModal").onclick = $("cancelModal").onclick = closeModal;

$("applicationForm").onsubmit = async (event) => {
  event.preventDefault();
  const id = $("applicationId").value;
  const payload = {
    company_name:$("companyName").value.trim(), job_title:$("jobTitle").value.trim(),
    location:$("location").value.trim() || null, job_type:$("jobType").value || null,
    status:$("appStatus").value, applied_date:$("appliedDate").value,
    interview_date:$("interviewDate").value || null, job_url:$("jobUrl").value.trim() || null,
    notes:$("notes").value.trim() || null
  };
  try {
    await request(id ? `/applications/${id}` : "/applications", {
      method:id ? "PUT" : "POST", body:JSON.stringify(payload)
    });
    closeModal(); await refreshDashboard();
  } catch (error) { $("formMessage").textContent = error.message; }
};

async function editApplication(id) {
  try { openModal(await request(`/applications/${id}`)); }
  catch (error) { alert(error.message); }
}
async function deleteApplication(id) {
  if (!confirm("Delete this job application?")) return;
  try { await request(`/applications/${id}`, {method:"DELETE"}); await refreshDashboard(); }
  catch (error) { alert(error.message); }
}

async function start() {
  if (!token) return showAuth();
  try {
    currentUser = await request("/auth/me");
    showApp();
  } catch { token = null; localStorage.removeItem("careertrack_token"); showAuth(); }
}
start();
