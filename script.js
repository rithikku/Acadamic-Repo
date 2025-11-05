const semesters = [
  { id: "sem1", name: "Semester 1", subjects: ["Problem Solving using C ", "Principles of Management", "Discrete Mathematics", "Computer Organization", "Cyber Security"] },
  { id: "sem2", name: "Semester 2", subjects: ["Web Technology", "Object Oriented Programming", "Operating Systems", "Database Management Systems", "Data Structures"] },
  { id: "sem3", name: "Semester 3", subjects: ["Python Programming", "Software Engineering", "Computer Network", "Cloud Computing", "Software Project Management", "Artificial Intelligence", "Big Data"] },
  { id: "sem4", name: "Semester 4", subjects: ["Startup and Entrepreneurial", "Project",] }
];

const STORAGE_KEY = "academic_repo_html_papers";
const ADMIN_CRED = { username: "teacher", password: "password123" };

// ---- Utility ----
function loadPapers() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}
function savePapers(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
function uid() {
  return Math.random().toString(36).substr(2, 9);
}

// ---- DOM references ----
const semesterList = document.getElementById("semesterList");
const subjectSelect = document.getElementById("subjectSelect");
const papersContainer = document.getElementById("papersContainer");
const paperCount = document.getElementById("paperCount");

// Tabs
const studentTab = document.getElementById("studentTab");
const adminTab = document.getElementById("adminTab");
const studentSection = document.getElementById("studentSection");
const adminSection = document.getElementById("adminSection");

// Admin elements
const loginPanel = document.getElementById("loginPanel");
const adminPanel = document.getElementById("adminPanel");
const loginBtn = document.getElementById("loginBtn");
const uploadBtn = document.getElementById("uploadBtn");
const logoutBtn = document.getElementById("logoutBtn");
const adminSemester = document.getElementById("adminSemester");
const adminSubject = document.getElementById("adminSubject");
const adminPapers = document.getElementById("adminPapers");

let selectedSemester = semesters[0].id;
let selectedSubject = semesters[0].subjects[0];
let adminLogged = false;

// ---- Initialize student view ----
function renderSemesters() {
  semesterList.innerHTML = "";
  semesters.forEach((sem) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.textContent = sem.name;
    btn.className = sem.id === selectedSemester ? "activeSem" : "";
    btn.onclick = () => {
      selectedSemester = sem.id;
      selectedSubject = sem.subjects[0];
      renderSemesters();
      renderSubjects();
      renderPapers();
    };
    li.appendChild(btn);
    semesterList.appendChild(li);
  });
}

function renderSubjects() {
  const sem = semesters.find((s) => s.id === selectedSemester);
  subjectSelect.innerHTML = "";
  sem.subjects.forEach((subj) => {
    const opt = document.createElement("option");
    opt.value = subj;
    opt.textContent = subj;
    subjectSelect.appendChild(opt);
  });
  subjectSelect.value = selectedSubject;
}

function renderPapers() {
  const papers = loadPapers().filter(
    (p) => p.semesterId === selectedSemester && p.subject === selectedSubject
  );
  papersContainer.innerHTML = "";
  paperCount.textContent = `Showing ${papers.length} paper(s)`;
  if (papers.length === 0) {
    papersContainer.innerHTML = "<p>No question papers uploaded yet.</p>";
  } else {
    papers.forEach((p) => {
      const div = document.createElement("div");
      div.className = "paper";
      div.innerHTML = `
        <div>
          <strong>${p.title}</strong><br>
          <small>${p.subject} • ${p.semesterName}</small>
        </div>
        <button>Download</button>
      `;
      div.querySelector("button").onclick = () => {
        const a = document.createElement("a");
        a.href = p.dataUrl;
        a.download = p.filename;
        a.click();
      };
      papersContainer.appendChild(div);
    });
  }
}

subjectSelect.addEventListener("change", (e) => {
  selectedSubject = e.target.value;
  renderPapers();
});

// ---- Admin functions ----
function renderAdminSemesters() {
  adminSemester.innerHTML = "";
  semesters.forEach((s) => {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = s.name;
    adminSemester.appendChild(opt);
  });
}

function renderAdminSubjects() {
  const sem = semesters.find((s) => s.id === adminSemester.value);
  adminSubject.innerHTML = "";
  sem.subjects.forEach((subj) => {
    const opt = document.createElement("option");
    opt.value = subj;
    opt.textContent = subj;
    adminSubject.appendChild(opt);
  });
}

adminSemester.addEventListener("change", renderAdminSubjects);

function renderAdminPapers() {
  const papers = loadPapers();
  adminPapers.innerHTML = "";
  if (papers.length === 0) {
    adminPapers.innerHTML = "<p>No papers uploaded yet.</p>";
  } else {
    papers.forEach((p) => {
      const div = document.createElement("div");
      div.className = "paper";
      div.innerHTML = `
        <div>
          <strong>${p.title}</strong><br>
          <small>${p.subject} • ${p.semesterName}</small>
        </div>
        <div>
          <button class="deleteBtn">Delete</button>
        </div>
      `;
      div.querySelector(".deleteBtn").onclick = () => {
        const confirmDel = confirm("Delete this paper?");
        if (confirmDel) {
          const newPapers = loadPapers().filter((x) => x.id !== p.id);
          savePapers(newPapers);
          renderAdminPapers();
          renderPapers();
        }
      };
      adminPapers.appendChild(div);
    });
  }
}

loginBtn.onclick = () => {
  const u = document.getElementById("username").value.trim();
  const p = document.getElementById("password").value.trim();
  if (u === ADMIN_CRED.username && p === ADMIN_CRED.password) {
    adminLogged = true;
    loginPanel.classList.add("hidden");
    adminPanel.classList.remove("hidden");
    renderAdminSemesters();
    renderAdminSubjects();
    renderAdminPapers();
  } else {
    alert("Invalid credentials!");
  }
};

uploadBtn.onclick = () => {
  if (!adminLogged) return alert("Please login first.");
  const file = document.getElementById("fileInput").files[0];
  if (!file) return alert("Select a file to upload.");
  const title = document.getElementById("paperTitle").value || file.name;
  const sem = semesters.find((s) => s.id === adminSemester.value);

  const reader = new FileReader();
  reader.onload = function () {
    const dataUrl = reader.result;
    const papers = loadPapers();
    papers.unshift({
      id: uid(),
      title,
      filename: file.name,
      dataUrl,
      subject: adminSubject.value,
      semesterId: sem.id,
      semesterName: sem.name,
      uploadedBy: ADMIN_CRED.username,
      uploadedAt: Date.now(),
    });
    savePapers(papers);
    alert("Uploaded successfully!");
    renderAdminPapers();
    renderPapers();
  };
  reader.readAsDataURL(file);
};

logoutBtn.onclick = () => {
  adminLogged = false;
  adminPanel.classList.add("hidden");
  loginPanel.classList.remove("hidden");
};

// ---- Tab switching ----
studentTab.onclick = () => {
  studentTab.classList.add("active");
  adminTab.classList.remove("active");
  studentSection.classList.remove("hidden");
  adminSection.classList.add("hidden");
};

adminTab.onclick = () => {
  adminTab.classList.add("active");
  studentTab.classList.remove("active");
  adminSection.classList.remove("hidden");
  studentSection.classList.add("hidden");
};

// ---- Init ----
renderSemesters();
renderSubjects();
renderPapers();
