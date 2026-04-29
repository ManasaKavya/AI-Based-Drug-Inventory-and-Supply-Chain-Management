"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { User, UserRole } from "./types"
import { mockUsers, demoCredentials } from "./mock-data"

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (email: string, password: string, name: string, organization: string, role: UserRole) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [registeredUsers, setRegisteredUsers] = useState<User[]>([])

  useEffect(() => {
    // Check for existing session
    const storedUser = localStorage.getItem("pharmachain_user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    // Load registered users
    const storedUsers = localStorage.getItem("pharmachain_registered_users")
    if (storedUsers) {
      setRegisteredUsers(JSON.parse(storedUsers))
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true)

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500))

    // Check demo credentials first
    const credential = demoCredentials.find((c) => c.email === email && c.password === password)
    if (credential) {
      const foundUser = mockUsers.find((u) => u.email === email)
      if (foundUser) {
        setUser(foundUser)
        localStorage.setItem("pharmachain_user", JSON.stringify(foundUser))
        setIsLoading(false)
        return { success: true }
      }
    }

    // Check registered users
    const registeredUser = registeredUsers.find((u) => u.email === email && localStorage.getItem(`pharmachain_pwd_${email}`) === password)
    if (registeredUser) {
      setUser(registeredUser)
      localStorage.setItem("pharmachain_user", JSON.stringify(registeredUser))
      setIsLoading(false)
      return { success: true }
    }

    setIsLoading(false)
    return { success: false, error: "Invalid email or password" }
  }

  const register = async (email: string, password: string, name: string, organization: string, role: UserRole): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true)

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500))

    // Check if email already exists
    const emailExists = mockUsers.some((u) => u.email === email) || registeredUsers.some((u) => u.email === email)
    if (emailExists) {
      setIsLoading(false)
      return { success: false, error: "Email already registered" }
    }

    // Create new user
    const newUser: User = {
      id: `user-${Date.now()}`,
      email,
      name,
      role,
      organization,
      createdAt: new Date(),
    }

    // Save password (in real app, this would be hashed)
    localStorage.setItem(`pharmachain_pwd_${email}`, password)

    // Save registered user
    const updatedUsers = [...registeredUsers, newUser]
    setRegisteredUsers(updatedUsers)
    localStorage.setItem("pharmachain_registered_users", JSON.stringify(updatedUsers))

    // Auto-login after registration
    setUser(newUser)
    localStorage.setItem("pharmachain_user", JSON.stringify(newUser))

    setIsLoading(false)
    return { success: true }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("pharmachain_user")
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
