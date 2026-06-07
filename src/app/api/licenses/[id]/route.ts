import { NextRequest, NextResponse } from "next/server"
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"
import { verifyAdminUser } from "@/server/admin"
import { getLicense as getLicenseById, updateLicense as updateLicenseData, deleteLicense } from "@/server/licenses"
import { logLicenseAction } from "@/server/admin"
import { UpdateLicenseSchema } from "@/validations"
import { z } from "zod"

/**
 * GET /api/licenses/[id]
 * Get specific license by ID
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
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

    const license = await getLicenseById(params.id)

    if (!license) {
      return NextResponse.json({ success: false, message: "License not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: { license },
    })
  } catch (error) {
    console.error("Error getting license:", error)
    return NextResponse.json(
      { success: false, message: "Error fetching license" },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/licenses/[id]
 * Update a license
 */
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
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
    const input = UpdateLicenseSchema.parse(body)

    // Get license first to check it exists
    const existingLicense = await getLicenseById(params.id)
    if (!existingLicense) {
      return NextResponse.json({ success: false, message: "License not found" }, { status: 404 })
    }

    // Update license
    const license = await updateLicenseData(params.id, input)

    // Log action
    await logLicenseAction(params.id, "updated", user.id, "License updated")

    return NextResponse.json({
      success: true,
      message: "License updated successfully",
      data: { license },
    })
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

    console.error("Error updating license:", error)
    return NextResponse.json(
      { success: false, message: "Error updating license" },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/licenses/[id]
 * Delete a license
 */
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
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

    // Get license first to check it exists
    const license = await getLicenseById(params.id)
    if (!license) {
      return NextResponse.json({ success: false, message: "License not found" }, { status: 404 })
    }

    // Delete license
    await deleteLicense(params.id)

    // Log action
    await logLicenseAction(params.id, "deleted", user.id, "License deleted")

    return NextResponse.json({
      success: true,
      message: "License deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting license:", error)
    return NextResponse.json(
      { success: false, message: "Error deleting license" },
      { status: 500 }
    )
  }
}
