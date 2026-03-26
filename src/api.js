const API_BASE = '/api/students'
const COURSE_BASE = '/api/course'
const COURSE_SELECTION_BASE = '/api/Selection'

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || '请求失败')
  return data
}

export async function getStudentList(params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== '' && value != null) {
      query.append(key, value)
    }
  })
  const queryStr = query.toString()
  const url = `${API_BASE}/getList${queryStr ? `?${queryStr}` : ''}`
  const res = await request(url)
  if (res.code === 200) return res.data || []
  throw new Error(res.message || '获取列表失败')
}

export async function getStudentDetail(id) {
  const res = await request(`${API_BASE}/detail?id=${id}`)
  if (res.code === 200) return res.data
  throw new Error(res.message || '获取详情失败')
}

export async function addStudent(student) {
  const res = await fetch(`${API_BASE}/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(student),
  })
  if (!res.ok) throw new Error('添加失败')
  return res.json().catch(() => ({}))
}

export async function updateStudent(id, student) {
  const res = await fetch(`${API_BASE}/edit/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(student),
  })
  if (!res.ok) throw new Error('更新失败')
  return res.json().catch(() => ({}))
}

export async function getCourseList(params = {}) {
  const query = new URLSearchParams()
  query.append('page', params.page ?? 0)
  query.append('size', params.size ?? 10)
  query.append('name', params.name ?? '')
  const res = await request(`${COURSE_BASE}/list?${query}`)
  if (res.code === 200 && res.data) {
    return {
      content: res.data.content || [],
      totalElements: res.data.totalElements ?? 0,
    }
  }
  throw new Error(res.message || '获取课程列表失败')
}

export function unwrapPage(data) {
  if (!data) return { content: [], totalElements: 0 }
  if (Array.isArray(data.content)) {
    return { content: data.content, totalElements: data.totalElements ?? 0 }
  }
  if (Array.isArray(data)) return { content: data, totalElements: data.length }
  return { content: [], totalElements: 0 }
}

export async function getCourseSelectionList(params = {}) {
  const query = new URLSearchParams()
  query.append('page', params.page ?? 0)
  query.append('size', params.size ?? 20)
  if (params.courseId != null && params.courseId !== '') {
    query.append('courseId', String(params.courseId))
  }
  const res = await request(`${COURSE_SELECTION_BASE}/list?${query}`)
  if (res.code === 200 && res.data) {
    return unwrapPage(res.data)
  }
  throw new Error(res.message || '获取选课记录失败')
}

export async function addCourseSelection(row) {
  const body = {
    studentId: row.studentId,
    courseId: row.courseId,
    statusSelection: row.statusSelection ?? '1',
  }
  if (row.id != null) body.id = row.id
  const res = await fetch(`${COURSE_SELECTION_BASE}/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || data.code !== 200) {
    throw new Error(data.message || '绑定失败')
  }
  return data
}

export async function addCourse(course) {
  const res = await fetch(`${COURSE_BASE}/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      course_title: course.course_title,
      teacher: course.teacher ?? '',
      time_info: course.time_info ?? '',
    }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || data.code !== 200) {
    throw new Error(data.message || '添加课程失败')
  }
  return data
}
