"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function GeneratorPage() {
  const router = useRouter()
  const [count, setCount] = useState(1)
  const [prefix, setPrefix] = useState("AIFA")
  const [loading, setLoading] = useState(false)
  const [generatedLicenses, setGeneratedLicenses] = useState<string[]>([])

  const handleGenerate = async () => {
    if (count < 1 || count > 100) {
      alert("Count must be between 1 and 100")
      return
    }

    if (!prefix || prefix.length > 4) {
      alert("Prefix must be 1-4 characters")
      return
    }

    setLoading(true)
    try {
      const response = await fetch("/api/licenses/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count, prefix }),
      })

      if (!response.ok) {
        throw new Error("Failed to generate licenses")
      }

      const data = await response.json()
      const keys = data.data.licenses.map(
        (license: any) => license.license_key
      )
      setGeneratedLicenses(keys)
    } catch (error) {
      console.error("Error:", error)
      alert("Failed to generate licenses")
    } finally {
      setLoading(false)
    }
  }

  const handleCopyAll = () => {
    const text = generatedLicenses.join("\n")
    navigator.clipboard.writeText(text)
    alert("Copied to clipboard!")
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">License Generator</h1>
            <p className="text-muted-foreground">
              Generate secure license keys
            </p>
          </div>
          <Button onClick={() => router.push("/dashboard")}>Back</Button>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Generate New Licenses</CardTitle>
            <CardDescription>
              Create one or multiple licenses at once
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Prefix</label>
                <Input
                  value={prefix}
                  onChange={(e) => setPrefix(e.target.value.toUpperCase().slice(0, 4))}
                  placeholder="AIFA"
                  maxLength={4}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  1-4 uppercase characters
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Count
                </label>
                <Input
                  type="number"
                  value={count}
                  onChange={(e) =>
                    setCount(Math.min(100, Math.max(1, parseInt(e.target.value) || 1)))
                  }
                  min="1"
                  max="100"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  1-100 licenses
                </p>
              </div>
            </div>
            <Button
              className="w-full"
              onClick={handleGenerate}
              disabled={loading}
            >
              {loading ? "Generating..." : "Generate Licenses"}
            </Button>
          </CardContent>
        </Card>

        {generatedLicenses.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Generated Licenses</CardTitle>
              <CardDescription>
                {generatedLicenses.length} license(s) created
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-muted p-4 rounded-md mb-4 max-h-96 overflow-y-auto font-mono text-sm">
                {generatedLicenses.map((key, index) => (
                  <div key={index} className="mb-2">
                    {key}
                  </div>
                ))}
              </div>
              <Button className="w-full" onClick={handleCopyAll}>
                Copy All to Clipboard
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
