import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getStudentDetail, updateStudent } from '../api'
import './EditStudent.css'

function EditStudent() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    gender: 1,
    age: '',
    clazz: '',
    phone: '',
    email: '',
  })

  useEffect(() => {
    async function loadStudent() {
      try {
        const student = await getStudentDetail(id)
        if (student) {
          setFormData({
            name: student.name || '',
            gender: student.gender ?? 1,
            age: student.age ?? '',
            clazz: student.clazz || '',
            phone: student.phone || '',
            email: student.email || '',
          })
        } else {
          setError('未找到该学生')
        }
      } catch (err) {
        setError(err.message || '加载失败')
      } finally {
        setLoading(false)
      }
    }
    loadStudent()
  }, [id])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'gender' ? parseInt(value, 10) : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.name.trim()) return
    try {
      setSaving(true)
      setError(null)
      await updateStudent(id, {
        name: formData.name.trim(),
        gender: formData.gender ?? 1,
        age: formData.age ? parseInt(formData.age, 10) : 0,
        clazz: formData.clazz || '',
        phone: formData.phone || '',
        email: formData.email || '',
      })
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message || '保存失败，请检查后端是否已实现 edit 接口')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    navigate(-1)
  }

  if (loading) {
    return (
      <div className="edit-page">
        <div className="edit-container">
          <div className="loading">加载中...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="edit-page">
      <div className="edit-container">
        <div className="edit-header">
          <h2>编辑学生</h2>
          <span className="edit-id">学号：{id}</span>
        </div>

        {error && <div className="error-msg">{error}</div>}

        <form className="edit-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label>姓名 *</label>
            <input
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="请输入姓名"
              required
            />
          </div>
          <div className="form-row">
            <label>性别</label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleInputChange}
            >
              <option value={1}>男</option>
              <option value={2}>女</option>
              <option value={0}>未知</option>
            </select>
          </div>
          <div className="form-row">
            <label>年龄</label>
            <input
              name="age"
              type="number"
              value={formData.age}
              onChange={handleInputChange}
              placeholder="请输入年龄"
            />
          </div>
          <div className="form-row">
            <label>班级</label>
            <input
              name="clazz"
              value={formData.clazz}
              onChange={handleInputChange}
              placeholder="请输入班级"
            />
          </div>
          <div className="form-row">
            <label>电话</label>
            <input
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="请输入电话"
            />
          </div>
          <div className="form-row">
            <label>邮箱</label>
            <input
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="请输入邮箱"
            />
          </div>
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleCancel}
            >
              取消
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? '保存中...' : '保存'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditStudent
