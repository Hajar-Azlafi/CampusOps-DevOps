import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)
export const AcademicYearContext = createContext(null)
export const SettingsContext = createContext(null)
export const ThemeContext = createContext(null)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth doit etre utilise a l'interieur d'un AuthProvider")
  }
  return context
}

export function useAcademicYear() {
  const context = useContext(AcademicYearContext)
  if (!context) {
    throw new Error(
      "useAcademicYear doit etre utilise a l'interieur d'un AcademicYearProvider",
    )
  }
  return context
}

export function useSettings() {
  const context = useContext(SettingsContext)
  if (!context) throw new Error('useSettings doit être utilisé dans un SettingsProvider')
  return context
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme doit être utilisé dans un ThemeProvider')
  return context
}
