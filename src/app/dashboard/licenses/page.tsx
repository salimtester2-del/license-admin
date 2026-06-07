"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface License {
  id: string
  license_key: string
  customer_name: string
  email: string
  active: boolean
  plan: "free" | "pro" | "enterprise"
  max_devices: number
  devices: number
  expires_at: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export default function LicensesPage() {
  const router = useRouter()
  const [licenses, setLicenses] = useState<License[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [page, setPage] = useState(1)
  const limit = 10

  useEffect(() => {
    fetchLicenses()
  }, [page, searchQuery])

  const fetchLicenses = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      })

      if (searchQuery.trim()) {
        params.append("q", searchQuery)
      }

      const response = await fetch(`/api/licenses?${params}`)

      if (!response.ok) {
        if (response.status === 401) {
          router.push("/auth/login")
        }
        throw new Error("Failed to fetch licenses")
      }

      const data = await response.json()
      setLicenses(data.data.licenses)
    } catch (error) {
      console.error("Error fetching licenses:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDisable = async (licenseId: string) => {
    if (!confirm("Are you sure you want to disable this license?")) return

    try {
      const response = await fetch(`/api/licenses/${licenseId}/disable`, {
        method: "POST",
      })

      if (response.ok) {
        fetchLicenses()
      }
    } catch (error) {
      console.error("Error disabling license:", error)
    }
  }

  const handleEnable = async (licenseId: string) => {
    try {
      const response = await fetch(`/api/licenses/${licenseId}/enable`, {
        method: "POST",
      })

      if (response.ok) {
        fetchLicenses()
      }
    } catch (error) {
      console.error("Error enabling license:", error)
    }
  }

  const handleDelete = async (licenseId: string) => {
    if (!confirm("Are you sure you want to delete this license? This action cannot be undone."))
      return

    try {
      const response = await fetch(`/api/licenses/${licenseId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        fetchLicenses()
      }
    } catch (error) {
      console.error("Error deleting license:", error)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">License Management</h1>
            <p className="text-muted-foreground">Manage all licenses in the system</p>
          </div>
          <Button onClick={() => router.push("/dashboard")}>Back to Dashboard</Button>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <Input
                placeholder="Search by license key, customer name, or email..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setPage(1)
                }}
              />
              <Button onClick={() => router.push("/dashboard")}>Add New</Button>
            </div>
          </CardContent>
        </Card>

        {loading ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">Loading...</p>
            </CardContent>
          </Card>
        ) : licenses.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">No licenses found</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b">
                  <tr className="bg-muted">
                    <th className="text-left p-4 font-medium">License Key</th>
                    <th className="text-left p-4 font-medium">Customer</th>
                    <th className="text-left p-4 font-medium">Email</th>
                    <th className="text-left p-4 font-medium">Plan</th>
                    <th className="text-left p-4 font-medium">Devices</th>
                    <th className="text-left p-4 font-medium">Status</th>
                    <th className="text-left p-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {licenses.map((license) => (
                    <tr key={license.id} className="border-b hover:bg-muted/50">
                      <td className="p-4 font-mono text-sm">{license.license_key}</td>
                      <td className="p-4">{license.customer_name}</td>
                      <td className="p-4 text-sm">{license.email}</td>
                      <td className="p-4">
                        <span className="capitalize text-sm font-medium">
                          {license.plan}
                        </span>
                      </td>
                      <td className="p-4">
                        {license.devices}/{license.max_devices}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            license.active
                              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                              : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                          }`}
                        >
                          {license.active ? "Active" : "Disabled"}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => router.push(`/dashboard/licenses/${license.id}`)}
                          >
                            Edit
                          </Button>
                          {license.active ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDisable(license.id)}
                            >
                              Disable
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEnable(license.id)}
                            >
                              Enable
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(license.id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t p-4 flex justify-between items-center">
              <Button
                variant="outline"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </Button>
              <span>Page {page}</span>
              <Button
                variant="outline"
                disabled={licenses.length < limit}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
