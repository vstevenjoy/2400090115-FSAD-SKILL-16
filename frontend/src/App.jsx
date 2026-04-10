import { useEffect, useState } from 'react'
import axios from 'axios'
import StudentForm from './components/StudentForm'
import StudentList from './components/StudentList'

const API_URL = 'http://localhost:8083/students'

const emptyForm = {
  name: '',
  email: '',
  course: '',
}

function App() {
  const [students, setStudents] = useState([])
  const [formData, setFormData] = useState(emptyForm)
  const [editingStudentId, setEditingStudentId] = useState(null)
  const [lookupId, setLookupId] = useState('')
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [statusMessage, setStatusMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchStudents = async () => {
    try {
      setLoading(true)
      const response = await axios.get(API_URL)
      setStudents(response.data)
      setErrorMessage('')
    } catch (error) {
      setErrorMessage('Unable to load students. Start the Skill-16 backend first.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStudents()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  const resetForm = () => {
    setFormData(emptyForm)
    setEditingStudentId(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    try {
      if (editingStudentId) {
        await axios.put(`${API_URL}/${editingStudentId}`, formData)
        setStatusMessage('Student updated successfully.')
      } else {
        await axios.post(API_URL, formData)
        setStatusMessage('Student added successfully.')
      }
      setErrorMessage('')
      resetForm()
      fetchStudents()
    } catch (error) {
      setStatusMessage('')
      setErrorMessage('Unable to save student. Check the form values and try again.')
    }
  }

  const handleEdit = (student) => {
    setEditingStudentId(student.id)
    setFormData({
      name: student.name,
      email: student.email,
      course: student.course,
    })
    setStatusMessage('')
    setErrorMessage('')
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`)
      if (editingStudentId === id) {
        resetForm()
      }
      if (selectedStudent?.id === id) {
        setSelectedStudent(null)
      }
      setStatusMessage('Student deleted successfully.')
      setErrorMessage('')
      fetchStudents()
    } catch (error) {
      setStatusMessage('')
      setErrorMessage('Delete failed. The student may not exist.')
    }
  }

  const handleLookup = async (event) => {
    event.preventDefault()
    if (!lookupId.trim()) {
      setSelectedStudent(null)
      return
    }

    try {
      const response = await axios.get(`${API_URL}/${lookupId}`)
      setSelectedStudent(response.data)
      setStatusMessage('Student fetched successfully.')
      setErrorMessage('')
    } catch (error) {
      setSelectedStudent(null)
      setStatusMessage('')
      setErrorMessage('Student not found for the given ID.')
    }
  }

  return (
    <div className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">Skill 16</p>
          <h1>Student CRUD + Swagger Demo</h1>
          <p className="subtitle">
            Use the React UI for normal CRUD testing and Swagger UI for API documentation.
          </p>
        </div>
        <a
          className="docs-link"
          href="http://localhost:8083/swagger-ui/index.html"
          target="_blank"
          rel="noreferrer"
        >
          Open Swagger UI
        </a>
      </header>

      <div className="content-grid">
        <StudentForm
          formData={formData}
          editingStudentId={editingStudentId}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onReset={resetForm}
        />

        <div className="right-column">
          <section className="card">
            <h2>Find Student by ID</h2>
            <form className="lookup-form" onSubmit={handleLookup}>
              <input
                type="number"
                min="1"
                placeholder="Enter student ID"
                value={lookupId}
                onChange={(event) => setLookupId(event.target.value)}
              />
              <button type="submit">Search</button>
            </form>

            {selectedStudent ? (
              <div className="lookup-result">
                <p><strong>ID:</strong> {selectedStudent.id}</p>
                <p><strong>Name:</strong> {selectedStudent.name}</p>
                <p><strong>Email:</strong> {selectedStudent.email}</p>
                <p><strong>Course:</strong> {selectedStudent.course}</p>
              </div>
            ) : (
              <p className="muted-text">Search a student ID to test the `GET /students/{'{id}'}` endpoint.</p>
            )}
          </section>

          <StudentList
            students={students}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>
      </div>

      {statusMessage ? <p className="status-banner success">{statusMessage}</p> : null}
      {errorMessage ? <p className="status-banner error">{errorMessage}</p> : null}
    </div>
  )
}

export default App
