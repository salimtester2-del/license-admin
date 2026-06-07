import { NextRequest, NextResponse } from "next/server"
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"

/**
 * POST /api/auth/logout
 * Logout current user
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createServerComponentClient({ cookies })

    const { error } = await supabase.auth.signOut()

    if (error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 500 }
      )
    }

    const response = NextResponse.json({
      success: true,
      message: "Logout successful",
    })

    // Clear auth cookies
    response.cookies.delete("sb-access-token")
    response.cookies.delete("sb-refresh-token")

    return response
  } catch (error) {
    console.error("Error logging out:", error)
    return NextResponse.json(
      { success: false, message: "Error logging out" },
      { status: 500 }
    )
  }
}
