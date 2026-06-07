import { NextRequest, NextResponse } from "next/server"
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"
import { verifyAdminUser } from "@/server/admin"
import { generateMultipleLicenseKeys } from "@/lib/license-generator"
import { createLicense } from "@/server/licenses"
import { logLicenseAction } from "@/server/admin"
import { GenerateLicenseSchema } from "@/validations"
import { z } from "zod"

/**
 * POST /api/licenses/generate
 * Generate multiple licenses
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createServerComponentClient({ cookies })

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
    }

    // Verify admin status
    const isAdmin = await verifyAdminUser(user.id)
    if (!isAdmin) {
      return NextResponse.json(
        { success: false, message: "Admin access required" },
        { status: 403 }
      )
    }

    const body = await request.json()
    const input = GenerateLicenseSchema.parse(body)

    // Generate license keys
    const keys = generateMultipleLicenseKeys(input.count, input.prefix)

    // Create licenses in database
    const licenses = []
    for (const key of keys) {
      const license = await createLicense(key, {
        customer_name: `Generated License ${Date.now()}`,
        email: "generated@example.com",
        plan: "pro",
        max_devices: 1,
      })

      licenses.push(license)

      // Log action
      await logLicenseAction(license.id, "generated", user.id, "License auto-generated")
    }

    return NextResponse.json(
      {
        success: true,
        message: `${input.count} license(s) generated successfully`,
        data: { licenses },
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request data",
          errors: error.errors,
        },
        { status: 400 }
      )
    }

    console.error("Error generating licenses:", error)
    return NextResponse.json(
      { success: false, message: "Error generating licenses" },
      { status: 500 }
    )
  }
}
