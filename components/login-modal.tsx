/** @format */

"use client";

import type React from "react";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (userData: any) => void;
}

export function
  LoginModal({ isOpen, onClose, onLogin }: LoginModalProps) {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const mockUsers = {
    admin: {
      role: "admin",
      name: "Dr. Sarah Johnson",
      department: "Administration",
      branch: "all", // Admin can access all branches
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
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Mock authentication
    const user = mockUsers[formData.username as keyof typeof mockUsers];

    if (user && formData.password === "password123") {
      onLogin({
        ...user,
        username: formData.username,
        id: Math.random().toString(36).substring(2, 11),
      });
    } else {
      setError(
        "Invalid credentials. Use username: admin, opd, manager, lab, or opd2 with password: password123"
      );
    }

    setIsLoading(false);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">
            Sign In
          </DialogTitle>
          <DialogDescription className="text-center">
            Access your healthcare management dashboard
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              type="text"
              value={formData.username}
              onChange={(e) => handleInputChange("username", e.target.value)}
              placeholder="Enter username"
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
              placeholder="Enter password"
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
      </DialogContent>
    </Dialog>
  );
}
