"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function LoginPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  })
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const mockUsers = {
    admin: {
      role: "admin",
      name: "Dr. Sarah Johnson",
      department: "Administration",
      branch: "all",
      canAccessAllBranches: true,
    },
    opd: {
      role: "opd_staff",
      name: "Maria Garcia",
      department: "OPD",
      branch: "downtown",
      canAccessAllBranches: false,
    },
    manager: {
      role: "manager",
      name: "Robert Thompson",
      department: "Management",
      branch: "downtown",
      canAccessAllBranches: false,
    },
    lab: {
      role: "lab_technician",
      name: "James Wilson",
      department: "Laboratory",
      branch: "downtown",
      canAccessAllBranches: false,
    },
    opd2: {
      role: "opd_staff",
      name: "Lisa Chen",
      department: "OPD",
      branch: "uptown",
      canAccessAllBranches: false,
    },
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    await new Promise((resolve) => setTimeout(resolve, 1000))

    const user = mockUsers[formData.username as keyof typeof mockUsers]

    if (user && formData.password === "password123") {
      const userData = {
        ...user,
        username: formData.username,
        id: Math.random().toString(36).substring(2, 11),
      }
      
      localStorage.setItem("healthcare_user", JSON.stringify(userData))
      
      if (user.canAccessAllBranches) {
        router.push("/branch-selection")
      } else {
        localStorage.setItem("selected_branch", user.branch)
        router.push(`/branch/${user.branch}/dashboard`)
      }
    } else {
      setError(
        "Invalid credentials. Use username: admin, opd, manager, lab, or opd2 with password: password123"
      )
    }

    setIsLoading(false)
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError("")
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto">
            <span className="text-primary-foreground font-bold text-lg">H+</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">HealthCare Pro</h1>
          <p className="text-muted-foreground">
            Comprehensive Healthcare Management System
          </p>
        </div>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Sign In</CardTitle>
            <CardDescription>
              Access your healthcare management dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  value={formData.username}
                  onChange={(e) => handleInputChange("username", e.target.value)}
                  placeholder="admin"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => handleInputChange("password", e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="bg-muted p-3 rounded-lg text-sm text-muted-foreground">
                <p className="font-medium mb-1">Demo Credentials:</p>
                <p>
                  Password:{" "}
                  <code className="bg-background px-1 rounded">password123</code>
                </p>
                <p>Usernames: admin, opd, manager, lab, opd2</p>
              </div>

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90"
                disabled={isLoading || !formData.username || !formData.password}
              >
                {isLoading ? "Signing In..." : "Sign In"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}