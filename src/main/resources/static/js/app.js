/**
 * Student Academic Records — front-end CRUD against Spring REST API.
 */
const API = "";

function setStatus(msg, isError = false) {
    const el = document.getElementById("status");
    el.textContent = msg || "";
    el.classList.toggle("error", Boolean(isError && msg));
}

async function apiJson(path, options = {}) {
    const res = await fetch(API + path, {
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        ...options,
    });
    if (res.status === 204) return null;
    let body = null;
    const text = await res.text();
    if (text) {
        try {
            body = JSON.parse(text);
        } catch {
            body = { error: text };
        }
    }
    if (!res.ok) {
        const err = body?.error || res.statusText;
        const details = body?.details?.join?.("; ") || "";
        throw new Error(details ? `${err} (${details})` : err);
    }
    return body;
}

let studentsCache = [];
let coursesCache = [];

function esc(s) {
    const d = document.createElement("div");
    d.textContent = s == null ? "" : String(s);
    return d.innerHTML;
}

function formatDate(iso) {
    if (!iso) return "—";
    const d = new Date(iso + "T12:00:00");
    return isNaN(d) ? iso : d.toLocaleDateString();
}

/* ---------- Tabs ---------- */
document.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => {
        const tab = btn.dataset.tab;
        document.querySelectorAll(".tab").forEach((b) => {
            b.classList.toggle("active", b === btn);
            b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        document.querySelectorAll(".panel").forEach((p) => {
            const show = p.id === `panel-${tab}`;
            p.toggleAttribute("hidden", !show);
            p.classList.toggle("active", show);
        });
        if (tab === "records") loadRecords().catch((e) => setStatus(e.message, true));
    });
});

/* ---------- Tables ---------- */
async function loadStudents() {
    studentsCache = await apiJson("/api/students");
    const tb = document.querySelector("#table-students tbody");
    tb.innerHTML = studentsCache
        .map(
            (s) => `
      <tr data-id="${s.id}">
        <td data-label="ID">${esc(s.studentNumber)}</td>
        <td data-label="Name">${esc(s.firstName)} ${esc(s.lastName)}</td>
        <td data-label="Email">${esc(s.email)}</td>
        <td data-label="Enrolled">${esc(formatDate(s.enrollmentDate))}</td>
        <td data-label="Actions" class="cell-actions">
          <button type="button" class="btn ghost small" data-action="edit-student">Edit</button>
          <button type="button" class="btn danger small" data-action="del-student">Delete</button>
        </td>
      </tr>`
        )
        .join("");
    refreshStudentFilter();
    setStatus(`Loaded ${studentsCache.length} student(s).`);
}

async function loadCourses() {
    coursesCache = await apiJson("/api/courses");
    const tb = document.querySelector("#table-courses tbody");
    tb.innerHTML = coursesCache
        .map(
            (c) => `
      <tr data-id="${c.id}">
        <td data-label="Code">${esc(c.code)}</td>
        <td data-label="Title">${esc(c.title)}</td>
        <td data-label="Credits">${esc(c.credits)}</td>
        <td data-label="Actions" class="cell-actions">
          <button type="button" class="btn ghost small" data-action="edit-course">Edit</button>
          <button type="button" class="btn danger small" data-action="del-course">Delete</button>
        </td>
      </tr>`
        )
        .join("");
    setStatus(`Loaded ${coursesCache.length} course(s).`);
}

function refreshStudentFilter() {
    const sel = document.getElementById("filter-student");
    const current = sel.value;
    sel.innerHTML =
        `<option value="">All students</option>` +
        studentsCache
            .map(
                (s) =>
                    `<option value="${s.id}">${esc(s.studentNumber)} — ${esc(s.firstName)} ${esc(s.lastName)}</option>`
            )
            .join("");
    if ([...sel.options].some((o) => o.value === current)) sel.value = current;
}

async function loadRecords() {
    const sid = document.getElementById("filter-student").value;
    const q = sid ? `?studentId=${encodeURIComponent(sid)}` : "";
    const rows = await apiJson("/api/academic-records" + q);
    const tb = document.querySelector("#table-records tbody");
    tb.innerHTML = rows
        .map(
            (r) => `
      <tr data-id="${r.id}">
        <td data-label="Student">${esc(r.studentNumber)} · ${esc(r.studentName)}</td>
        <td data-label="Course">${esc(r.courseCode)} — ${esc(r.courseTitle)}</td>
        <td data-label="Term">${esc(r.semester)} ${esc(r.academicYear)}</td>
        <td data-label="Grade">${esc(r.grade)}</td>
        <td data-label="Recorded">${esc(formatDate(r.recordedAt))}</td>
        <td data-label="Actions" class="cell-actions">
          <button type="button" class="btn ghost small" data-action="edit-record">Edit</button>
          <button type="button" class="btn danger small" data-action="del-record">Delete</button>
        </td>
      </tr>`
        )
        .join("");
    setStatus(`Loaded ${rows.length} record(s).`);
}

document.getElementById("filter-student").addEventListener("change", () => {
    loadRecords().catch((e) => setStatus(e.message, true));
});

/* ---------- Modal ---------- */
const modalRoot = document.getElementById("modal-root");
const modalTitle = document.getElementById("modal-title");
const modalForm = document.getElementById("modal-form");

function openModal(title, formHtml) {
    modalTitle.textContent = title;
    modalForm.innerHTML = formHtml;
    modalRoot.hidden = false;
    const first = modalForm.querySelector("input,select,textarea");
    first?.focus();
}

function closeModal() {
    modalRoot.hidden = true;
    modalForm.innerHTML = "";
}

modalRoot.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeModal);
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modalRoot.hidden) closeModal();
});

let modalMode = { type: "", id: null };

/* ---------- Student form ---------- */
document.getElementById("btn-add-student").addEventListener("click", () => {
    modalMode = { type: "student", id: null };
    openModal(
        "Add student",
        `
    <div class="field"><label for="f-sn">Student number</label><input id="f-sn" name="studentNumber" required maxlength="32"></div>
    <div class="field"><label for="f-fn">First name</label><input id="f-fn" name="firstName" required maxlength="100"></div>
    <div class="field"><label for="f-ln">Last name</label><input id="f-ln" name="lastName" required maxlength="100"></div>
    <div class="field"><label for="f-em">Email</label><input id="f-em" name="email" type="email" required maxlength="255"></div>
    <div class="field"><label for="f-dob">Date of birth</label><input id="f-dob" name="dateOfBirth" type="date"></div>
    <div class="field"><label for="f-en">Enrollment date</label><input id="f-en" name="enrollmentDate" type="date" required></div>
  `
    );
});

document.querySelector("#table-students tbody").addEventListener("click", (e) => {
    const tr = e.target.closest("tr");
    if (!tr) return;
    const id = Number(tr.dataset.id);
    const s = studentsCache.find((x) => x.id === id);
    if (e.target.matches("[data-action=edit-student]") && s) {
        modalMode = { type: "student", id };
        openModal(
            "Edit student",
            `
      <div class="field"><label for="f-sn">Student number</label><input id="f-sn" name="studentNumber" required maxlength="32" value="${esc(s.studentNumber)}"></div>
      <div class="field"><label for="f-fn">First name</label><input id="f-fn" name="firstName" required maxlength="100" value="${esc(s.firstName)}"></div>
      <div class="field"><label for="f-ln">Last name</label><input id="f-ln" name="lastName" required maxlength="100" value="${esc(s.lastName)}"></div>
      <div class="field"><label for="f-em">Email</label><input id="f-em" name="email" type="email" required maxlength="255" value="${esc(s.email)}"></div>
      <div class="field"><label for="f-dob">Date of birth</label><input id="f-dob" name="dateOfBirth" type="date" value="${s.dateOfBirth || ""}"></div>
      <div class="field"><label for="f-en">Enrollment date</label><input id="f-en" name="enrollmentDate" type="date" required value="${s.enrollmentDate}"></div>
    `
        );
    }
    if (e.target.matches("[data-action=del-student]")) {
        if (!confirm("Delete this student and all their academic records?")) return;
        apiJson(`/api/students/${id}`, { method: "DELETE" })
            .then(() => loadStudents())
            .then(() => loadRecords().catch(() => {}))
            .catch((err) => setStatus(err.message, true));
    }
});

/* ---------- Course form ---------- */
document.getElementById("btn-add-course").addEventListener("click", () => {
    modalMode = { type: "course", id: null };
    openModal(
        "Add course",
        `
    <div class="field"><label for="f-code">Course code</label><input id="f-code" name="code" required maxlength="32"></div>
    <div class="field"><label for="f-title">Title</label><input id="f-title" name="title" required maxlength="200"></div>
    <div class="field"><label for="f-cr">Credits</label><input id="f-cr" name="credits" type="number" min="1" max="12" value="3" required></div>
  `
    );
});

document.querySelector("#table-courses tbody").addEventListener("click", (e) => {
    const tr = e.target.closest("tr");
    if (!tr) return;
    const id = Number(tr.dataset.id);
    const c = coursesCache.find((x) => x.id === id);
    if (e.target.matches("[data-action=edit-course]") && c) {
        modalMode = { type: "course", id };
        openModal(
            "Edit course",
            `
      <div class="field"><label for="f-code">Course code</label><input id="f-code" name="code" required maxlength="32" value="${esc(c.code)}"></div>
      <div class="field"><label for="f-title">Title</label><input id="f-title" name="title" required maxlength="200" value="${esc(c.title)}"></div>
      <div class="field"><label for="f-cr">Credits</label><input id="f-cr" name="credits" type="number" min="1" max="12" value="${esc(c.credits)}" required></div>
    `
        );
    }
    if (e.target.matches("[data-action=del-course]")) {
        if (!confirm("Delete this course? Fails if academic records still reference it.")) return;
        apiJson(`/api/courses/${id}`, { method: "DELETE" })
            .then(() => loadCourses())
            .catch((err) => setStatus(err.message, true));
    }
});

function optionsStudents(selectedId) {
    return studentsCache
        .map(
            (s) =>
                `<option value="${s.id}" ${Number(selectedId) === s.id ? "selected" : ""}>${esc(s.studentNumber)} — ${esc(s.firstName)} ${esc(s.lastName)}</option>`
        )
        .join("");
}

function optionsCourses(selectedId) {
    return coursesCache
        .map(
            (c) =>
                `<option value="${c.id}" ${Number(selectedId) === c.id ? "selected" : ""}>${esc(c.code)} — ${esc(c.title)}</option>`
        )
        .join("");
}

document.getElementById("btn-add-record").addEventListener("click", () => {
    if (!studentsCache.length || !coursesCache.length) {
        setStatus("Add at least one student and one course before creating records.", true);
        return;
    }
    const fs = document.getElementById("filter-student").value;
    modalMode = { type: "record", id: null };
    openModal(
        "Add academic record",
        `
    <div class="field"><label for="f-rsid">Student</label><select id="f-rsid" name="studentId" required>${optionsStudents(fs || studentsCache[0].id)}</select></div>
    <div class="field"><label for="f-rcid">Course</label><select id="f-rcid" name="courseId" required>${optionsCourses(coursesCache[0].id)}</select></div>
    <div class="field"><label for="f-gr">Grade</label><input id="f-gr" name="grade" required maxlength="8" placeholder="e.g. A, B+, 3.7"></div>
    <div class="field"><label for="f-sem">Semester</label>
      <select id="f-sem" name="semester" required>
        <option>Fall</option><option>Spring</option><option>Summer</option>
      </select>
    </div>
    <div class="field"><label for="f-ay">Academic year</label><input id="f-ay" name="academicYear" required maxlength="20" placeholder="2025-2026"></div>
    <div class="field"><label for="f-notes">Notes</label><textarea id="f-notes" name="notes" maxlength="500"></textarea></div>
    <div class="field"><label for="f-ra">Recorded date</label><input id="f-ra" name="recordedAt" type="date"></div>
  `
    );
});

document.querySelector("#table-records tbody").addEventListener("click", async (e) => {
    const tr = e.target.closest("tr");
    if (!tr) return;
    const id = Number(tr.dataset.id);
    if (e.target.matches("[data-action=del-record]")) {
        if (!confirm("Delete this academic record?")) return;
        try {
            await apiJson(`/api/academic-records/${id}`, { method: "DELETE" });
            await loadRecords();
        } catch (err) {
            setStatus(err.message, true);
        }
        return;
    }
    if (!e.target.matches("[data-action=edit-record]")) return;
    let r;
    try {
        r = await apiJson(`/api/academic-records/${id}`);
    } catch (err) {
        setStatus(err.message, true);
        return;
    }
    modalMode = { type: "record", id };
    openModal(
        "Edit academic record",
        `
    <div class="field"><label for="f-rsid">Student</label><select id="f-rsid" name="studentId" required>${optionsStudents(r.studentId)}</select></div>
    <div class="field"><label for="f-rcid">Course</label><select id="f-rcid" name="courseId" required>${optionsCourses(r.courseId)}</select></div>
    <div class="field"><label for="f-gr">Grade</label><input id="f-gr" name="grade" required maxlength="8" value="${esc(r.grade)}"></div>
    <div class="field"><label for="f-sem">Semester</label>
      <select id="f-sem" name="semester" required>
        ${["Fall", "Spring", "Summer"]
            .map((sem) => `<option${r.semester === sem ? " selected" : ""}>${sem}</option>`)
            .join("")}
      </select>
    </div>
    <div class="field"><label for="f-ay">Academic year</label><input id="f-ay" name="academicYear" required maxlength="20" value="${esc(r.academicYear)}"></div>
    <div class="field"><label for="f-notes">Notes</label><textarea id="f-notes" name="notes" maxlength="500">${esc(r.notes || "")}</textarea></div>
    <div class="field"><label for="f-ra">Recorded date</label><input id="f-ra" name="recordedAt" type="date" value="${r.recordedAt || ""}"></div>
  `
    );
});

modalForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(modalForm);
    const payload = Object.fromEntries(fd.entries());
    try {
        if (modalMode.type === "student") {
            const body = {
                studentNumber: payload.studentNumber.trim(),
                firstName: payload.firstName.trim(),
                lastName: payload.lastName.trim(),
                email: payload.email.trim(),
                dateOfBirth: payload.dateOfBirth || null,
                enrollmentDate: payload.enrollmentDate,
            };
            if (modalMode.id)
                await apiJson(`/api/students/${modalMode.id}`, { method: "PUT", body: JSON.stringify(body) });
            else await apiJson("/api/students", { method: "POST", body: JSON.stringify(body) });
            closeModal();
            await loadStudents();
        } else if (modalMode.type === "course") {
            const body = {
                code: payload.code.trim(),
                title: payload.title.trim(),
                credits: Number(payload.credits),
            };
            if (modalMode.id)
                await apiJson(`/api/courses/${modalMode.id}`, { method: "PUT", body: JSON.stringify(body) });
            else await apiJson("/api/courses", { method: "POST", body: JSON.stringify(body) });
            closeModal();
            await loadCourses();
        } else if (modalMode.type === "record") {
            const body = {
                studentId: Number(payload.studentId),
                courseId: Number(payload.courseId),
                grade: payload.grade.trim(),
                semester: payload.semester.trim(),
                academicYear: payload.academicYear.trim(),
                notes: payload.notes?.trim() || null,
                recordedAt: payload.recordedAt || null,
            };
            if (modalMode.id)
                await apiJson(`/api/academic-records/${modalMode.id}`, {
                    method: "PUT",
                    body: JSON.stringify(body),
                });
            else await apiJson("/api/academic-records", { method: "POST", body: JSON.stringify(body) });
            closeModal();
            await loadRecords();
        }
    } catch (err) {
        setStatus(err.message, true);
    }
});

/* ---------- Boot ---------- */
(async function init() {
    try {
        await loadStudents();
        await loadCourses();
    } catch (err) {
        setStatus(
            err.message + " — Check MySQL is running and application.properties credentials match your server.",
            true
        );
    }
})();
