import { supabaseServer } from "@/lib/supabase-server"
import { Database } from "@/types/database.types"

/**
 * Verify if a user is an admin
 * This function uses the service role key and should only be called from the server
 */
export async function verifyAdminUser(userId: string): Promise<boolean> {
  try {
    const { data, error } = await supabaseServer
      .from("admins")
      .select("id")
      .eq("id", userId)
      .single()

    if (error || !data) {
      return false
    }

    return true
  } catch (error) {
    console.error("Error verifying admin user:", error)
    return false
  }
}

/**
 * Get admin user details
 */
export async function getAdminUser(userId: string) {
  try {
    const { data, error } = await supabaseServer
      .from("admins")
      .select("*")
      .eq("id", userId)
      .single()

    if (error || !data) {
      return null
    }

    return data as Database["public"]["Tables"]["admins"]["Row"]
  } catch (error) {
    console.error("Error getting admin user:", error)
    return null
  }
}

/**
 * Create admin user (used in setup/seed)
 */
export async function createAdminUser(
  id: string,
  email: string,
  role: "admin" | "super_admin" = "admin"
) {
  try {
    const { data, error } = await supabaseServer
      .from("admins")
      .insert({
        id,
        email,
        role,
      })
      .select()
      .single()

    if (error) {
      throw error
    }

    return data as Database["public"]["Tables"]["admins"]["Row"]
  } catch (error) {
    console.error("Error creating admin user:", error)
    throw error
  }
}

/**
 * Log license action
 */
export async function logLicenseAction(
  licenseId: string,
  action: string,
  adminId: string | null = null,
  description?: string
) {
  try {
    const { data, error } = await supabaseServer
      .from("license_logs")
      .insert({
        license_id: licenseId,
        action,
        admin_id: adminId,
        description: description || null,
      })
      .select()
      .single()

    if (error) {
      console.error("Error logging license action:", error)
      return null
    }

    return data as Database["public"]["Tables"]["license_logs"]["Row"]
  } catch (error) {
    console.error("Error in logLicenseAction:", error)
    return null
  }
}
