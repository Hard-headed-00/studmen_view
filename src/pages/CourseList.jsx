import { useState, useEffect, useCallback } from 'react'
import { getCourseList, addCourse } from '../api'

function pickCourseTitle(row) {
  return row?.course_title ?? row?.courseTitle ?? ''
}

function pickTimeInfo(row) {
  return row?.time_info ?? row?.timeInfo ?? ''
}

function CourseList() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isAdding, setIsAdding] = useState(false)
  const [searchName, setSearchName] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [formData, setFormData] = useState({
    course_title: '',
    teacher: '',
    time_info: '',
  })

  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const { content } = await getCourseList({
        page: 0,
        size: 50,
        name: appliedSearch,
      })
      setRows(Array.isArray(content) ? content : [])
    } catch (err) {
      setError(err.message || '加载失败，请确保后端服务运行在 8080 端口')
      setRows([])
    } finally {
      setLoading(false)
    }
  }, [appliedSearch])

  useEffect(() => {
    fetchCourses()
  }, [fetchCourses])

  const handleAdd = async () => {
    if (!formData.course_title.trim()) {
      alert('请填写课程名称')
      return
    }
    try {
      await addCourse({
        course_title: formData.course_title.trim(),
        teacher: formData.teacher.trim() || '',
        time_info: formData.time_info.trim() || '',
      })
      setFormData({ course_title: '', teacher: '', time_info: '' })
      setIsAdding(false)
      await fetchCourses()
    } catch (err) {
      alert(err.message || '添加失败')
    }
  }

  const resetAdd = () => {
    setFormData({ course_title: '', teacher: '', time_info: '' })
    setIsAdding(false)
  }

  return (
    <>
      <div className="toolbar">
        <input
          type="text"
          placeholder="按课程名搜索..."
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          className="search-input"
        />
        <button
          className="btn btn-secondary"
          onClick={() => setAppliedSearch(searchName.trim())}
        >
          搜索
        </button>
        <button className="btn btn-secondary" onClick={fetchCourses}>
          刷新
        </button>
        <button
          className="btn btn-primary"
          onClick={() => {
            resetAdd()
            setIsAdding(true)
          }}
        >
          + 添加课程
        </button>
      </div>

      {error && <div className="error-msg">{error}</div>}

      {isAdding && (
        <div className="form-card">
          <h3>添加课程</h3>
          <div className="form-grid">
            <input
              placeholder="课程名称 *"
              value={formData.course_title}
              onChange={(e) =>
                setFormData((p) => ({ ...p, course_title: e.target.value }))
              }
            />
            <input
              placeholder="授课教师"
              value={formData.teacher}
              onChange={(e) =>
                setFormData((p) => ({ ...p, teacher: e.target.value }))
              }
            />
            <input
              placeholder="上课时间 / 节次"
              value={formData.time_info}
              onChange={(e) =>
                setFormData((p) => ({ ...p, time_info: e.target.value }))
              }
            />
          </div>
          <div className="form-actions">
            <button className="btn btn-secondary" onClick={resetAdd}>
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
                <th>ID</th>
                <th>课程名称</th>
                <th>教师</th>
                <th>时间</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="empty">
                    暂无课程数据
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.id}</td>
                    <td>{pickCourseTitle(row)}</td>
                    <td>{row.teacher || '-'}</td>
                    <td>{pickTimeInfo(row) || '-'}</td>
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

export default CourseList
