import { NextRequest, NextResponse } from "next/server"
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"
import { verifyAdminUser } from "@/server/admin"
import {
  createLicense,
  getAllLicenses,
  searchLicenses,
  getLicense as getLicenseById,
  updateLicense as updateLicenseData,
} from "@/server/licenses"
import { logLicenseAction } from "@/server/admin"
import { CreateLicenseSchema, UpdateLicenseSchema } from "@/validations"
import { generateLicenseKey } from "@/lib/license-generator"
import { z } from "zod"

/**
 * GET /api/licenses
 * Get all licenses with pagination and search
 */
export async function GET(request: NextRequest) {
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

    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get("q")
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const offset = (page - 1) * limit

    let result

    if (query && query.trim()) {
      result = await searchLicenses(query, limit, offset)
    } else {
      result = await getAllLicenses(limit, offset)
    }

    return NextResponse.json({
      success: true,
      data: {
        licenses: result.licenses,
        pagination: {
          page,
          limit,
          total: result.count,
          totalPages: Math.ceil(result.count / limit),
        },
      },
    })
  } catch (error) {
    console.error("Error getting licenses:", error)
    return NextResponse.json(
      { success: false, message: "Error fetching licenses" },
      { status: 500 }
    )
  }
}

/**
 * POST /api/licenses
 * Create a new license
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
    const input = CreateLicenseSchema.parse(body)

    // Generate license key
    const licenseKey = generateLicenseKey("AIFA")

    // Create license
    const license = await createLicense(licenseKey, {
      customer_name: input.customer_name,
      email: input.email,
      plan: input.plan,
      max_devices: input.max_devices || 1,
      expires_at: input.expires_at || null,
      notes: input.notes || null,
    })

    // Log action
    await logLicenseAction(license.id, "created", user.id, "License created manually")

    return NextResponse.json(
      {
        success: true,
        message: "License created successfully",
        data: { license },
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

    console.error("Error creating license:", error)
    return NextResponse.json(
      { success: false, message: "Error creating license" },
      { status: 500 }
    )
  }
}
