import { useState, useEffect, useCallback } from 'react'
import {
  getStudentList,
  getCourseList,
  getCourseSelectionList,
  addCourseSelection,
  unwrapPage,
} from '../api'

function courseTitle(c) {
  return c?.course_title ?? c?.courseTitle ?? ''
}

const SELECTION_STATUS_LABEL = {
  0: '已结束',
  1: '进行中',
}

function formatSelectionStatus(value) {
  if (value == null || value === '') return '-'
  const key = String(value)
  return SELECTION_STATUS_LABEL[key] ?? value
}

function CourseBinding() {
  const [courses, setCourses] = useState([])
  const [students, setStudents] = useState([])
  const [courseId, setCourseId] = useState('')
  const [studentId, setStudentId] = useState('')
  /** 选择状态：与库表 enum 一致，0 已结束，1 进行中 */
  const [statusSelection, setStatusSelection] = useState('1')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingOptions, setLoadingOptions] = useState(true)
  const [error, setError] = useState(null)

  const loadOptions = useCallback(async () => {
    try {
      setLoadingOptions(true)
      const [courseRes, studentPage] = await Promise.all([
        getCourseList({ page: 0, size: 100, name: '' }),
        getStudentList({ page: 0, size: 100, name: '' }),
      ])
      setCourses(courseRes.content || [])
      const { content } = unwrapPage(studentPage)
      setStudents(content)
    } catch (err) {
      setError(err.message || '加载下拉数据失败')
    } finally {
      setLoadingOptions(false)
    }
  }, [])

  useEffect(() => {
    loadOptions()
  }, [loadOptions])

  const fetchBindings = useCallback(async () => {
    if (!courseId) {
      setRows([])
      return
    }
    try {
      setLoading(true)
      setError(null)
      const { content } = await getCourseSelectionList({
        page: 0,
        size: 50,
        courseId: Number(courseId),
      })
      setRows(content || [])
    } catch (err) {
      setError(err.message || '加载选课记录失败')
      setRows([])
    } finally {
      setLoading(false)
    }
  }, [courseId])

  useEffect(() => {
    fetchBindings()
  }, [fetchBindings])

  const studentName = (id) =>
    students.find((s) => String(s.id) === String(id))?.name ?? id

  const courseName = (id) =>
    courseTitle(courses.find((c) => String(c.id) === String(id))) || id

  const handleBind = async () => {
    if (!courseId) {
      alert('请先选择课程')
      return
    }
    if (!studentId) {
      alert('请选择学生')
      return
    }
    try {
      await addCourseSelection({
        studentId: Number(studentId),
        courseId: Number(courseId),
        statusSelection,
      })
      setStudentId('')
      await fetchBindings()
    } catch (err) {
      alert(err.message || '绑定失败')
    }
  }

  return (
    <>
      <p className="binding-hint">
        选择一门课程后，可从学生列表中挑选并绑定到该课程（选课记录）。
      </p>

      {error && <div className="error-msg">{error}</div>}

      <div className="form-card binding-form">
        <h3>新增绑定</h3>
        <div className="binding-grid">
          <div className="binding-field">
            <label>课程</label>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              disabled={loadingOptions}
            >
              <option value="">请选择课程</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {courseTitle(c) || `课程 #${c.id}`}
                </option>
              ))}
            </select>
          </div>
          <div className="binding-field">
            <label>学生</label>
            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              disabled={loadingOptions}
            >
              <option value="">请选择学生</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}（{s.id}）
                </option>
              ))}
            </select>
          </div>
          <div className="binding-field">
            <label>选择状态</label>
            <select
              value={statusSelection}
              onChange={(e) => setStatusSelection(e.target.value)}
            >
              <option value="1">进行中</option>
              <option value="0">已结束</option>
            </select>
          </div>
        </div>
        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={loadOptions}
          >
            刷新选项
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleBind}
          >
            绑定
          </button>
        </div>
      </div>

      <div className="table-wrapper">
        <h3 className="binding-table-title">
          当前课程的选课记录
          {courseId ? `（${courseName(courseId)}）` : '（请先选择课程）'}
        </h3>
        {loading ? (
          <div className="loading">加载中...</div>
        ) : (
          <table className="student-table">
            <thead>
              <tr>
                <th>记录 ID</th>
                <th>学生</th>
                <th>课程</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              {!courseId ? (
                <tr>
                  <td colSpan={4} className="empty">
                    请先在上方选择一门课程
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="empty">
                    暂无绑定记录，请在上方添加
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.id}</td>
                    <td>{studentName(row.studentId)}</td>
                    <td>{courseName(row.courseId)}</td>
                    <td>{formatSelectionStatus(row.statusSelection)}</td>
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

export default CourseBinding
