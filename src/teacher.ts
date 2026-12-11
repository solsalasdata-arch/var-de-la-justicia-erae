import { createContext, useContext } from 'react'

export const teacherKey = 'erae-teacher-mode'
export const TeacherContext = createContext(false)
export const useTeacherMode = () => useContext(TeacherContext)

export function readTeacherMode() {
  try {
    return localStorage.getItem(teacherKey) === 'on'
  } catch {
    return false
  }
}
