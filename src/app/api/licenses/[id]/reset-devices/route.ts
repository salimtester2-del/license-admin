import { NextRequest, NextResponse } from "next/server"
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"
import { verifyAdminUser } from "@/server/admin"
import { resetAllDevices } from "@/server/devices"
import { logLicenseAction } from "@/server/admin"

/**
 * POST /api/licenses/[id]/reset-devices
 * Reset all devices for a license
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

    // Reset devices
    await resetAllDevices(params.id)

    // Log action
    await logLicenseAction(params.id, "devices_reset", user.id, "All devices reset")

    return NextResponse.json({
      success: true,
      message: "All devices reset successfully",
    })
  } catch (error) {
    console.error("Error resetting devices:", error)
    return NextResponse.json(
      { success: false, message: "Error resetting devices" },
      { status: 500 }
    )
  }
}
