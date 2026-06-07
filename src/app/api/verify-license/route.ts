import { NextRequest, NextResponse } from "next/server"
import { verifyAdminUser } from "@/server/admin"
import { getLicenseByKey, getDevicesForLicense } from "@/server/licenses"
import { verifyLicense } from "@/lib/license-verifier"
import { VerifyLicenseSchema } from "@/validations"
import { z } from "zod"

/**
 * POST /api/verify-license
 * Public endpoint for Chrome extension to verify license
 * This endpoint does NOT require authentication
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const input = VerifyLicenseSchema.parse(body)

    const status = await verifyLicense(input.licenseKey, input.deviceId)

    return NextResponse.json(
      {
        success: status.valid,
        valid: status.valid,
        active: status.active,
        message: status.message,
        expiresAt: status.expiresAt,
        remainingDevices: status.remainingDevices,
        isExpired: status.isExpired,
      },
      {
        status: status.valid ? 200 : 401,
      }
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

    console.error("Error verifying license:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Error verifying license",
      },
      { status: 500 }
    )
  }
}
