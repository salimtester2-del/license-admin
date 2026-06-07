import { NextRequest, NextResponse } from "next/server"
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"

/**
 * GET /api/auth/user
 * Get current user
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createServerComponentClient({ cookies })

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error || !user) {
      return NextResponse.json(
        { success: false, message: "Not authenticated" },
        { status: 401 }
      )
    }

    // Get admin info if user is admin
    const { data: adminData } = await supabase
      .from("admins")
      .select("*")
      .eq("id", user.id)
      .single()

    return NextResponse.json({
      success: true,
      data: {
        user,
        admin: adminData,
      },
    })
  } catch (error) {
    console.error("Error getting user:", error)
    return NextResponse.json(
      { success: false, message: "Error getting user" },
      { status: 500 }
    )
  }
}
