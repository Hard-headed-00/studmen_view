import { useState, useEffect, useCallback } from 'react'
import { Routes, Route, Link, Outlet, NavLink } from 'react-router-dom'
import { getStudentList, addStudent } from './api'
import EditStudent from './pages/EditStudent'
import CourseList from './pages/CourseList'
import CourseBinding from './pages/CourseBinding'
import './App.css'

function MainLayout() {
  return (
    <>
      <nav className="tabs" aria-label="功能切换">
        <NavLink
          to="/"
          end
          className={({ isActive }) => (isActive ? 'tab active' : 'tab')}
        >
          学生管理
        </NavLink>
        <NavLink
          to="/courses"
          className={({ isActive }) => (isActive ? 'tab active' : 'tab')}
        >
          课程管理
        </NavLink>
        <NavLink
          to="/bind"
          className={({ isActive }) => (isActive ? 'tab active' : 'tab')}
        >
          选课绑定
        </NavLink>
      </nav>
      <Outlet />
    </>
  )
}

function StudentList() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isAdding, setIsAdding] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    gender: 1,
    age: '',
    clazz: '',
    phone: '',
    email: '',
  })

  const [searchParams, setSearchParams] = useState({
    name: '',
  })


  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const list = await getStudentList({ page: 0, size: 10,name:searchParams.name })
      setStudents(Array.isArray(list.content) ? list.content : [])
    } catch (err) {
      setError(err.message || '加载失败，请确保后端服务运行在 8080 端口')
      setStudents([])
    } finally {
      setLoading(false)
    }
  }, [ searchParams.name ])

  useEffect(() => {
    fetchStudents()
  }, [ fetchStudents ])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'gender' ? parseInt(value, 10) : value,
    }))
  }

  const resetForm = () => {
    setFormData({
      name: '',
      gender: 1,
      age: '',
      clazz: '',
      phone: '',
      email: '',
    })
    setIsAdding(false)
  }

  const handleAdd = async () => {
    if (!formData.name.trim()) return
    try {
      await addStudent({
        name: formData.name.trim(),
        gender: formData.gender ?? 1,
        age: formData.age ? parseInt(formData.age, 10) : 0,
        clazz: formData.clazz || '',
        phone: formData.phone || '',
        email: formData.email || '',
      })
      resetForm()
      await fetchStudents()
    } catch (err) {
      alert(err.message || '添加失败')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('确定要删除该学生吗？')) return
    try {
      const res = await fetch(`/api/students/remove/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('删除失败')
      await fetchStudents()
    } catch (err) {
      alert(err.message || '删除失败，请检查后端是否已实现 remove 接口')
    }
  }

  const genderMap = { 0: '未知', 1: '男', 2: '女' }

  return (
    <>
      <div className="toolbar">
        <input
          type="text"
          placeholder="搜索姓名或班级..."
          value={formData.name}
          onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
          className="search-input"
        />
        <button className="btn btn-secondary" onClick={() => setSearchParams((prev) => ({ ...prev, name: formData.name }))}>
          刷新
        </button>
        <button
          className="btn btn-primary"
          onClick={() => {
            resetForm()
            setIsAdding(true)
          }}
        >
          + 添加学生
        </button>
      </div>

      {error && <div className="error-msg">{error}</div>}

      {isAdding && (
        <div className="form-card">
          <h3>添加学生</h3>
          <div className="form-grid">
            <input
              name="name"
              placeholder="姓名 *"
              value={formData.name}
              onChange={handleInputChange}
            />
            <select
              name="gender"
              value={formData.gender}
              onChange={handleInputChange}
            >
              <option value={1}>男</option>
              <option value={2}>女</option>
              <option value={0}>未知</option>
            </select>
            <input
              name="age"
              type="number"
              placeholder="年龄"
              value={formData.age}
              onChange={handleInputChange}
            />
            <input
              name="clazz"
              placeholder="班级"
              value={formData.clazz}
              onChange={handleInputChange}
            />
            <input
              name="phone"
              placeholder="电话"
              value={formData.phone}
              onChange={handleInputChange}
            />
            <input
              name="email"
              type="email"
              placeholder="邮箱"
              value={formData.email}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-actions">
            <button className="btn btn-secondary" onClick={resetForm}>
              取消
            </button>
            <button className="btn btn-primary" onClick={handleAdd}>
              添加
            </button>
          </div>
        </div>
      )}

      <div className="table-wrapper">
        {loading ? (
          <div className="loading">加载中...</div>
        ) : (
          <table className="student-table">
            <thead>
              <tr>
                <th>学号</th>
                <th>姓名</th>
                <th>性别</th>
                <th>年龄</th>
                <th>班级</th>
                <th>电话</th>
                <th>邮箱</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan={8} className="empty">
                    {students.length === 0 ? '暂无学生数据' : '无匹配结果'}
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id}>
                    <td>{student.id}</td>
                    <td>{student.name}</td>
                    <td>{genderMap[student.gender] ?? '-'}</td>
                    <td>{student.age ?? '-'}</td>
                    <td>{student.clazz || '-'}</td>
                    <td>{student.phone || '-'}</td>
                    <td>{student.email || '-'}</td>
                    <td>
                      <Link
                        to={`/edit/${student.id}`}
                        state={{ student }}
                        className="btn btn-small"
                      >
                        编辑
                      </Link>
                      <button
                        className="btn btn-small btn-danger"
                        onClick={() => handleDelete(student.id)}
                      >
                        删除
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}

function App() {
  return (
    <div className="app">
      <header className="header">
        <Link to="/" className="header-title">
          <h1>学生管理系统</h1>
        </Link>
      </header>

      <main className="main">
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<StudentList />} />
            <Route path="/courses" element={<CourseList />} />
            <Route path="/bind" element={<CourseBinding />} />
          </Route>
          <Route path="/edit/:id" element={<EditStudent />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
