import { NextRequest, NextResponse } from "next/server"
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"
import { verifyAdminUser } from "@/server/admin"
import { getLicense as getLicenseById, updateLicense as updateLicenseData } from "@/server/licenses"
import { logLicenseAction } from "@/server/admin"

/**
 * POST /api/licenses/[id]/disable
 * Disable a license
 */
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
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

    // Get license first
    const license = await getLicenseById(params.id)
    if (!license) {
      return NextResponse.json({ success: false, message: "License not found" }, { status: 404 })
    }

    // Update license to disabled
    const updated = await updateLicenseData(params.id, { active: false })

    // Log action
    await logLicenseAction(params.id, "disabled", user.id, "License disabled")

    return NextResponse.json({
      success: true,
      message: "License disabled successfully",
      data: { license: updated },
    })
  } catch (error) {
    console.error("Error disabling license:", error)
    return NextResponse.json(
      { success: false, message: "Error disabling license" },
      { status: 500 }
    )
  }
}
