"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert } from "@/components/ui/alert"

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
}

export default function EditLicensePage({
  params,
}: {
  params: { id: string }
}) {
  const router = useRouter()
  const [license, setLicense] = useState<License | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState({
    customer_name: "",
    email: "",
    max_devices: "1",
    expires_at: "",
    notes: "",
  })

  useEffect(() => {
    fetchLicense()
  }, [params.id])

  const fetchLicense = async () => {
    try {
      const response = await fetch(`/api/licenses/${params.id}`)
      if (!response.ok) {
        throw new Error("Failed to fetch license")
      }

      const data = await response.json()
      setLicense(data.data.license)
      setFormData({
        customer_name: data.data.license.customer_name,
        email: data.data.license.email,
        max_devices: data.data.license.max_devices.toString(),
        expires_at: data.data.license.expires_at
          ? new Date(data.data.license.expires_at).toISOString().split("T")[0]
          : "",
        notes: data.data.license.notes || "",
      })
    } catch (error) {
      console.error("Error fetching license:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const response = await fetch(`/api/licenses/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: formData.customer_name,
          email: formData.email,
          max_devices: parseInt(formData.max_devices),
          expires_at: formData.expires_at
            ? new Date(formData.expires_at).toISOString()
            : null,
          notes: formData.notes,
        }),
      })

      if (response.ok) {
        router.push("/dashboard/licenses")
      } else {
        alert("Failed to save license")
      }
    } catch (error) {
      console.error("Error saving license:", error)
      alert("Failed to save license")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  if (!license) {
    return <div className="flex items-center justify-center min-h-screen">License not found</div>
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Edit License</h1>
            <p className="text-muted-foreground">Update license information</p>
          </div>
          <Button variant="outline" onClick={() => router.back()}>
            Back
          </Button>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>License Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">License Key</label>
              <Input value={license.license_key} disabled />
              <p className="text-xs text-muted-foreground mt-1">Cannot be changed</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Customer Name</label>
              <Input
                value={formData.customer_name}
                onChange={(e) =>
                  setFormData({ ...formData, customer_name: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Max Devices
              </label>
              <Input
                type="number"
                min="1"
                value={formData.max_devices}
                onChange={(e) =>
                  setFormData({ ...formData, max_devices: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Expiration Date (Optional)
              </label>
              <Input
                type="date"
                value={formData.expires_at}
                onChange={(e) =>
                  setFormData({ ...formData, expires_at: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Notes
              </label>
              <textarea
                className="w-full p-2 border rounded-md"
                rows={4}
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
              />
            </div>

            <div className="pt-4 flex gap-2">
              <Button onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push("/dashboard/licenses")}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Additional Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Plan</label>
              <p className="text-sm text-muted-foreground capitalize">
                {license.plan}
              </p>
            </div>

            <div>
              <label className="text-sm font-medium">Status</label>
              <p
                className={`text-sm ${
                  license.active
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {license.active ? "Active" : "Disabled"}
              </p>
            </div>

            <div>
              <label className="text-sm font-medium">Devices</label>
              <p className="text-sm text-muted-foreground">
                {license.devices} / {license.max_devices}
              </p>
            </div>

            <div>
              <label className="text-sm font-medium">Created At</label>
              <p className="text-sm text-muted-foreground">
                {new Date(license.created_at).toLocaleString()}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
