"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import type { UserRole } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Pill, AlertCircle, Eye, EyeOff, CheckCircle, AlertTriangle } from "lucide-react"

const ROLES: { value: UserRole; label: string; description: string }[] = [
  {
    value: "manufacturer",
    label: "Manufacturer",
    description: "Produce and distribute pharmaceuticals",
  },
  {
    value: "vendor",
    label: "Vendor/Distributor",
    description: "Wholesale distribution of drugs",
  },
  {
    value: "hospital",
    label: "Hospital/Healthcare",
    description: "Pharmacy and patient dispensing",
  },
]

interface PasswordStrength {
  score: 0 | 1 | 2 | 3
  message: string
  color: string
}

export function RegisterPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [name, setName] = useState("")
  const [organization, setOrganization] = useState("")
  const [role, setRole] = useState<UserRole>("manufacturer")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { register } = useAuth()
  const router = useRouter()

  const validatePassword = (pwd: string): PasswordStrength => {
    let score = 0
    if (pwd.length >= 8) score++
    if (/[A-Z]/.test(pwd)) score++
    if (/[0-9]/.test(pwd)) score++
    if (/[^A-Za-z0-9]/.test(pwd)) score++

    const strengthLevels: Record<number, PasswordStrength> = {
      0: { score: 0, message: "Too weak", color: "text-red-600" },
      1: { score: 1, message: "Weak", color: "text-orange-600" },
      2: { score: 2, message: "Fair", color: "text-yellow-600" },
      3: { score: 3, message: "Strong", color: "text-green-600" },
    }

    return strengthLevels[Math.min(score, 3)]
  }

  const passwordStrength = validatePassword(password)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validation
    if (!email || !password || !confirmPassword || !name || !organization) {
      setError("All fields are required")
      return
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long")
      return
    }

    if (!/[A-Z]/.test(password)) {
      setError("Password must contain at least one uppercase letter")
      return
    }

    if (!/[0-9]/.test(password)) {
      setError("Password must contain at least one number")
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    setIsSubmitting(true)

    const result = await register(email, password, name, organization, role)

    if (result.success) {
      router.push("/dashboard")
    } else {
      setError(result.error || "Registration failed")
    }

    setIsSubmitting(false)
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-sidebar text-sidebar-foreground flex-col justify-between p-12">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-primary rounded-lg">
              <Pill className="h-8 w-8 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold">PharmaChain</span>
          </div>
          <p className="text-sidebar-foreground/70 text-lg">Join the network</p>
        </div>

        <div className="space-y-8">
          <h2 className="text-3xl font-bold text-balance">Complete traceability from manufacturer to patient</h2>

          <div className="grid gap-6">
            <div className="flex items-start gap-4">
              <CheckCircle className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold">Secure Registration</h3>
                <p className="text-sm text-sidebar-foreground/70">Create your account with verified credentials</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <CheckCircle className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold">Role-based Access</h3>
                <p className="text-sm text-sidebar-foreground/70">Define your organization type upon registration</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <CheckCircle className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold">Instant Access</h3>
                <p className="text-sm text-sidebar-foreground/70">Start managing your supply chain immediately</p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-sm text-sidebar-foreground/50">Join leading pharmaceutical companies worldwide</p>
      </div>

      {/* Right Panel - Registration Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background overflow-y-auto">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="p-2 bg-primary rounded-lg">
              <Pill className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">PharmaChain</span>
          </div>

          <Card className="border-0 shadow-lg">
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl">Create Account</CardTitle>
              <CardDescription>Register to join the PharmaChain network</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Smith"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="organization">Organization Name</Label>
                  <Input
                    id="organization"
                    type="text"
                    placeholder="Your Company Inc."
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">Organization Type</Label>
                  <Select value={role} onValueChange={(value) => setRole(value as UserRole)}>
                    <SelectTrigger id="role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((r) => (
                        <SelectItem key={r.value} value={r.value}>
                          {r.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {ROLES.find((r) => r.value === role)?.description}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Create a strong password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span className="sr-only">{showPassword ? "Hide password" : "Show password"}</span>
                    </Button>
                  </div>
                  {password && (
                    <div className="flex items-center gap-2 mt-1">
                      <div className="h-1.5 flex-1 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            passwordStrength.score === 0
                              ? "w-1/4 bg-red-500"
                              : passwordStrength.score === 1
                                ? "w-1/2 bg-orange-500"
                                : passwordStrength.score === 2
                                  ? "w-3/4 bg-yellow-500"
                                  : "w-full bg-green-500"
                          }`}
                        />
                      </div>
                      <span className={`text-xs font-medium ${passwordStrength.color}`}>
                        {passwordStrength.message}
                      </span>
                    </div>
                  )}
                  <div className="space-y-1 text-xs text-muted-foreground mt-2">
                    <div className={password.length >= 8 ? "text-green-600" : ""}>
                      {password.length >= 8 ? "✓" : "○"} At least 8 characters
                    </div>
                    <div className={/[A-Z]/.test(password) ? "text-green-600" : ""}>
                      {/[A-Z]/.test(password) ? "✓" : "○"} One uppercase letter
                    </div>
                    <div className={/[0-9]/.test(password) ? "text-green-600" : ""}>
                      {/[0-9]/.test(password) ? "✓" : "○"} One number
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span className="sr-only">
                        {showConfirmPassword ? "Hide password" : "Show password"}
                      </span>
                    </Button>
                  </div>
                  {confirmPassword && password !== confirmPassword && (
                    <div className="flex items-center gap-2 text-xs text-red-600">
                      <AlertTriangle className="h-3 w-3" />
                      Passwords do not match
                    </div>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting || password !== confirmPassword}
                >
                  {isSubmitting ? "Creating Account..." : "Create Account"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="text-center text-sm">
            <span className="text-muted-foreground">Already have an account? </span>
            <Button
              variant="link"
              className="p-0 h-auto"
              onClick={() => router.push("/login")}
            >
              Sign in
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
