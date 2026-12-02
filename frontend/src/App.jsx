import { useEffect, useRef, useState } from 'react'

const API = ''
const TABS = [
  { id: 'students', label: 'Students' },
  { id: 'courses', label: 'Courses' },
  { id: 'records', label: 'Academic records' },
]

async function apiJson(path, options = {}) {
  let response
  try {
    response = await fetch(API + path, {
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      ...options,
    })
  } catch {
    throw new Error('Could not connect to the server. Please try again.')
  }

  if (response.status === 204) return null
  const text = await response.text()
  let body = null
  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      body = { error: text }
    }
  }
  if (!response.ok) {
    const message = body?.error || response.statusText || 'Request failed'
    const details = body?.details?.join?.('; ') || ''
    throw new Error(details ? `${message} (${details})` : message)
  }
  return body
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(`${value}T12:00:00`)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString()
}

function App() {
  const [activeTab, setActiveTab] = useState('students')
  const [students, setStudents] = useState([])
  const [courses, setCourses] = useState([])
  const [records, setRecords] = useState([])
  const [filterStudent, setFilterStudent] = useState('')
  const [status, setStatus] = useState({ text: 'Loading records…', error: false })
  const [modal, setModal] = useState(null)

  async function loadStudents() {
    const rows = await apiJson('/api/students')
    setStudents(rows)
    return rows
  }

  async function loadCourses() {
    const rows = await apiJson('/api/courses')
    setCourses(rows)
    return rows
  }

  async function loadRecords(studentId = filterStudent) {
    const query = studentId ? `?studentId=${encodeURIComponent(studentId)}` : ''
    const rows = await apiJson(`/api/academic-records${query}`)
    setRecords(rows)
    setStatus({ text: `Loaded ${rows.length} record(s).`, error: false })
    return rows
  }

  function fail(error) {
    setStatus({ text: error.message || 'Something went wrong.', error: true })
  }

  useEffect(() => {
    Promise.all([loadStudents(), loadCourses()])
      .then(([studentRows, courseRows]) => {
        setStatus({
          text: `Loaded ${studentRows.length} student(s) and ${courseRows.length} course(s).`,
          error: false,
        })
      })
      .catch(fail)
  }, [])

  useEffect(() => {
    if (activeTab === 'records') loadRecords().catch(fail)
  }, [activeTab, filterStudent])

  async function saveEntity(type, id, values) {
    try {
      if (type === 'student') {
        const body = {
          studentNumber: values.studentNumber.trim(),
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          email: values.email.trim(),
          dateOfBirth: values.dateOfBirth || null,
          enrollmentDate: values.enrollmentDate,
        }
        await apiJson(id ? `/api/students/${id}` : '/api/students', {
          method: id ? 'PUT' : 'POST',
          body: JSON.stringify(body),
        })
        setModal(null)
        const rows = await loadStudents()
        setStatus({ text: `${id ? 'Updated' : 'Added'} student. ${rows.length} total.`, error: false })
      } else if (type === 'course') {
        const body = {
          code: values.code.trim(),
          title: values.title.trim(),
          credits: Number(values.credits),
        }
        await apiJson(id ? `/api/courses/${id}` : '/api/courses', {
          method: id ? 'PUT' : 'POST',
          body: JSON.stringify(body),
        })
        setModal(null)
        await loadCourses()
        setStatus({ text: `${id ? 'Updated' : 'Added'} course.`, error: false })
      } else {
        const body = {
          studentId: Number(values.studentId),
          courseId: Number(values.courseId),
          grade: values.grade.trim(),
          semester: values.semester.trim(),
          academicYear: values.academicYear.trim(),
          notes: values.notes?.trim() || null,
          recordedAt: values.recordedAt || null,
        }
        await apiJson(id ? `/api/academic-records/${id}` : '/api/academic-records', {
          method: id ? 'PUT' : 'POST',
          body: JSON.stringify(body),
        })
        setModal(null)
        await loadRecords()
      }
    } catch (error) {
      fail(error)
    }
  }

  async function deleteEntity(type, row) {
    const labels = {
      student: 'Delete this student and all their academic records?',
      course: 'Delete this course? This fails if academic records still reference it.',
      record: 'Delete this academic record?',
    }
    if (!window.confirm(labels[type])) return
    const paths = {
      student: `/api/students/${row.id}`,
      course: `/api/courses/${row.id}`,
      record: `/api/academic-records/${row.id}`,
    }
    try {
      await apiJson(paths[type], { method: 'DELETE' })
      if (type === 'student') {
        await loadStudents()
        if (activeTab === 'records') await loadRecords()
      } else if (type === 'course') {
        await loadCourses()
      } else {
        await loadRecords()
      }
      setStatus({ text: `${type === 'record' ? 'Academic record' : type} deleted.`, error: false })
    } catch (error) {
      fail(error)
    }
  }

  function openNew(type) {
    if (type === 'record' && (!students.length || !courses.length)) {
      setStatus({ text: 'Add at least one student and one course before creating records.', error: true })
      return
    }
    const data = type === 'record'
      ? { studentId: filterStudent || students[0].id, courseId: courses[0].id }
      : null
    setModal({ type, data })
  }

  function openEdit(type, row) {
    setModal({ type, data: row })
  }

  return (
    <>
      <header className="site-header">
        <div className="wrap header-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true" />
            <div>
              <h1>Academic Records</h1>
              <p className="tagline">Students, courses, and graded results</p>
            </div>
          </div>
        </div>
      </header>

      <main className="wrap">
        <nav className="tabs" role="tablist" aria-label="Sections">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              className={`tab${activeTab === tab.id ? ' active' : ''}`}
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <p className={`status${status.error ? ' error' : ''}`} role="status" aria-live="polite">
          {status.text}
        </p>

        <section id="panel-students" className={`panel${activeTab === 'students' ? ' active' : ''}`} role="tabpanel" aria-labelledby="tab-students" hidden={activeTab !== 'students'}>
          <div className="panel-head">
            <h2>Students</h2>
            <button type="button" className="btn primary" onClick={() => openNew('student')}>Add student</button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Enrolled</th><th>Actions</th></tr></thead>
              <tbody>
                {students.length ? students.map((student) => (
                  <tr key={student.id}>
                    <td data-label="ID">{student.studentNumber}</td>
                    <td data-label="Name">{student.firstName} {student.lastName}</td>
                    <td data-label="Email">{student.email}</td>
                    <td data-label="Enrolled">{formatDate(student.enrollmentDate)}</td>
                    <td data-label="Actions" className="cell-actions">
                      <button type="button" className="btn ghost small" onClick={() => openEdit('student', student)}>Edit</button>
                      <button type="button" className="btn danger small" onClick={() => deleteEntity('student', student)}>Delete</button>
                    </td>
                  </tr>
                )) : <EmptyRow columns={5} text="No students yet. Add your first student to begin." />}
              </tbody>
            </table>
          </div>
        </section>

        <section id="panel-courses" className={`panel${activeTab === 'courses' ? ' active' : ''}`} role="tabpanel" aria-labelledby="tab-courses" hidden={activeTab !== 'courses'}>
          <div className="panel-head">
            <h2>Courses</h2>
            <button type="button" className="btn primary" onClick={() => openNew('course')}>Add course</button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Code</th><th>Title</th><th>Credits</th><th>Actions</th></tr></thead>
              <tbody>
                {courses.length ? courses.map((course) => (
                  <tr key={course.id}>
                    <td data-label="Code">{course.code}</td>
                    <td data-label="Title">{course.title}</td>
                    <td data-label="Credits">{course.credits}</td>
                    <td data-label="Actions" className="cell-actions">
                      <button type="button" className="btn ghost small" onClick={() => openEdit('course', course)}>Edit</button>
                      <button type="button" className="btn danger small" onClick={() => deleteEntity('course', course)}>Delete</button>
                    </td>
                  </tr>
                )) : <EmptyRow columns={4} text="No courses yet. Add your first course to begin." />}
              </tbody>
            </table>
          </div>
        </section>

        <section id="panel-records" className={`panel${activeTab === 'records' ? ' active' : ''}`} role="tabpanel" aria-labelledby="tab-records" hidden={activeTab !== 'records'}>
          <div className="panel-head">
            <h2>Academic records</h2>
            <div className="panel-actions">
              <label className="filter">
                <span>Filter by student</span>
                <select value={filterStudent} onChange={(event) => setFilterStudent(event.target.value)}>
                  <option value="">All students</option>
                  {students.map((student) => <option key={student.id} value={student.id}>{student.studentNumber} — {student.firstName} {student.lastName}</option>)}
                </select>
              </label>
              <button type="button" className="btn primary" onClick={() => openNew('record')}>Add record</button>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Student</th><th>Course</th><th>Term</th><th>Grade</th><th>Recorded</th><th>Actions</th></tr></thead>
              <tbody>
                {records.length ? records.map((record) => (
                  <tr key={record.id}>
                    <td data-label="Student">{record.studentNumber} · {record.studentName}</td>
                    <td data-label="Course">{record.courseCode} — {record.courseTitle}</td>
                    <td data-label="Term">{record.semester} {record.academicYear}</td>
                    <td data-label="Grade">{record.grade}</td>
                    <td data-label="Recorded">{formatDate(record.recordedAt)}</td>
                    <td data-label="Actions" className="cell-actions">
                      <button type="button" className="btn ghost small" onClick={() => openEdit('record', record)}>Edit</button>
                      <button type="button" className="btn danger small" onClick={() => deleteEntity('record', record)}>Delete</button>
                    </td>
                  </tr>
                )) : <EmptyRow columns={6} text="No academic records match this filter." />}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {modal && <EntityModal key={`${modal.type}-${modal.data?.id || 'new'}`} modal={modal} students={students} courses={courses} onClose={() => setModal(null)} onSave={saveEntity} />}
    </>
  )
}

function EmptyRow({ columns, text }) {
  return <tr><td className="empty-row" colSpan={columns}>{text}</td></tr>
}

function EntityModal({ modal, students, courses, onClose, onSave }) {
  const { type, data } = modal
  const [values, setValues] = useState(() => data || (type === 'student'
    ? { studentNumber: '', firstName: '', lastName: '', email: '', dateOfBirth: '', enrollmentDate: '' }
    : type === 'course'
      ? { code: '', title: '', credits: 3 }
      : { studentId: students[0]?.id || '', courseId: courses[0]?.id || '', grade: '', semester: 'Fall', academicYear: '', notes: '', recordedAt: '' }))
  const firstInput = useRef(null)
  const editing = Boolean(data?.id)
  const title = `${editing ? 'Edit' : 'Add'} ${type === 'record' ? 'academic record' : type}`
  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }))

  useEffect(() => {
    firstInput.current?.focus()
    const handleKey = (event) => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [])

  function submit(event) {
    event.preventDefault()
    onSave(type, data?.id || null, values)
  }

  return (
    <div className="modal-root" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <header className="modal-header">
          <h2 id="modal-title">{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">&times;</button>
        </header>
        <form id="modal-form" className="modal-body" onSubmit={submit}>
          {type === 'student' && <>
            <Field label="Student number" name="studentNumber" value={values.studentNumber} onChange={set} required maxLength={32} inputRef={firstInput} />
            <Field label="First name" name="firstName" value={values.firstName} onChange={set} required maxLength={100} />
            <Field label="Last name" name="lastName" value={values.lastName} onChange={set} required maxLength={100} />
            <Field label="Email" name="email" type="email" value={values.email} onChange={set} required maxLength={255} />
            <Field label="Date of birth" name="dateOfBirth" type="date" value={values.dateOfBirth || ''} onChange={set} />
            <Field label="Enrollment date" name="enrollmentDate" type="date" value={values.enrollmentDate || ''} onChange={set} required />
          </>}
          {type === 'course' && <>
            <Field label="Course code" name="code" value={values.code} onChange={set} required maxLength={32} inputRef={firstInput} />
            <Field label="Title" name="title" value={values.title} onChange={set} required maxLength={200} />
            <Field label="Credits" name="credits" type="number" value={values.credits} onChange={set} required min={1} max={12} />
          </>}
          {type === 'record' && <>
            <div className="field"><label htmlFor="studentId">Student</label><select id="studentId" ref={firstInput} value={values.studentId || ''} onChange={(event) => set('studentId', event.target.value)} required>{students.map((student) => <option key={student.id} value={student.id}>{student.studentNumber} — {student.firstName} {student.lastName}</option>)}</select></div>
            <div className="field"><label htmlFor="courseId">Course</label><select id="courseId" value={values.courseId || ''} onChange={(event) => set('courseId', event.target.value)} required>{courses.map((course) => <option key={course.id} value={course.id}>{course.code} — {course.title}</option>)}</select></div>
            <Field label="Grade" name="grade" value={values.grade || ''} onChange={set} required maxLength={8} placeholder="e.g. A, B+, 3.7" />
            <div className="field"><label htmlFor="semester">Semester</label><select id="semester" value={values.semester || 'Fall'} onChange={(event) => set('semester', event.target.value)} required>{['Fall', 'Spring', 'Summer'].map((semester) => <option key={semester}>{semester}</option>)}</select></div>
            <Field label="Academic year" name="academicYear" value={values.academicYear || ''} onChange={set} required maxLength={20} placeholder="2025-2026" />
            <div className="field"><label htmlFor="notes">Notes</label><textarea id="notes" value={values.notes || ''} onChange={(event) => set('notes', event.target.value)} maxLength={500} /></div>
            <Field label="Recorded date" name="recordedAt" type="date" value={values.recordedAt || ''} onChange={set} />
          </>}
        </form>
        <footer className="modal-footer">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button type="submit" form="modal-form" className="btn primary">Save</button>
        </footer>
      </section>
    </div>
  )
}

function Field({ label, name, type = 'text', value = '', onChange, inputRef, ...attributes }) {
  const id = `field-${name}`
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} ref={inputRef} name={name} type={type} value={value ?? ''} onChange={(event) => onChange(name, event.target.value)} {...attributes} />
    </div>
  )
}

export default App