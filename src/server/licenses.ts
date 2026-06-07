import { supabaseServer } from "@/lib/supabase-server"
import { Database } from "@/types/database.types"

export async function createLicense(
  licenseKey: string,
  data: Omit<Database["public"]["Tables"]["licenses"]["Insert"], "license_key">
) {
  try {
    const { data: license, error } = await supabaseServer
      .from("licenses")
      .insert({
        ...data,
        license_key: licenseKey,
      })
      .select()
      .single()

    if (error) {
      throw error
    }

    return license as Database["public"]["Tables"]["licenses"]["Row"]
  } catch (error) {
    console.error("Error creating license:", error)
    throw error
  }
}

export async function getLicense(licenseId: string) {
  try {
    const { data, error } = await supabaseServer
      .from("licenses")
      .select("*")
      .eq("id", licenseId)
      .single()

    if (error) {
      return null
    }

    return data as Database["public"]["Tables"]["licenses"]["Row"]
  } catch (error) {
    console.error("Error getting license:", error)
    return null
  }
}

export async function getLicenseByKey(licenseKey: string) {
  try {
    const { data, error } = await supabaseServer
      .from("licenses")
      .select("*")
      .eq("license_key", licenseKey)
      .single()

    if (error) {
      return null
    }

    return data as Database["public"]["Tables"]["licenses"]["Row"]
  } catch (error) {
    console.error("Error getting license by key:", error)
    return null
  }
}

export async function updateLicense(
  licenseId: string,
  updates: Database["public"]["Tables"]["licenses"]["Update"]
) {
  try {
    const { data, error } = await supabaseServer
      .from("licenses")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", licenseId)
      .select()
      .single()

    if (error) {
      throw error
    }

    return data as Database["public"]["Tables"]["licenses"]["Row"]
  } catch (error) {
    console.error("Error updating license:", error)
    throw error
  }
}

export async function deleteLicense(licenseId: string) {
  try {
    const { error } = await supabaseServer
      .from("licenses")
      .delete()
      .eq("id", licenseId)

    if (error) {
      throw error
    }

    return true
  } catch (error) {
    console.error("Error deleting license:", error)
    throw error
  }
}

export async function getAllLicenses(limit = 100, offset = 0) {
  try {
    const { data, error, count } = await supabaseServer
      .from("licenses")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      throw error
    }

    return { licenses: data as Database["public"]["Tables"]["licenses"]["Row"][], count: count || 0 }
  } catch (error) {
    console.error("Error getting all licenses:", error)
    throw error
  }
}

export async function searchLicenses(query: string, limit = 100, offset = 0) {
  try {
    const { data, error, count } = await supabaseServer
      .from("licenses")
      .select("*", { count: "exact" })
      .or(
        `license_key.ilike.%${query}%,customer_name.ilike.%${query}%,email.ilike.%${query}%`
      )
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      throw error
    }

    return { licenses: data as Database["public"]["Tables"]["licenses"]["Row"][], count: count || 0 }
  } catch (error) {
    console.error("Error searching licenses:", error)
    throw error
  }
}

export async function getExpiredLicenses() {
  try {
    const now = new Date().toISOString()
    const { data, error } = await supabaseServer
      .from("licenses")
      .select("*")
      .lt("expires_at", now)
      .eq("active", true)

    if (error) {
      throw error
    }

    return data as Database["public"]["Tables"]["licenses"]["Row"][]
  } catch (error) {
    console.error("Error getting expired licenses:", error)
    return []
  }
}

export async function getExpiringLicenses(days = 7) {
  try {
    const now = new Date()
    const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000)

    const { data, error } = await supabaseServer
      .from("licenses")
      .select("*")
      .gte("expires_at", now.toISOString())
      .lte("expires_at", futureDate.toISOString())
      .eq("active", true)

    if (error) {
      throw error
    }

    return data as Database["public"]["Tables"]["licenses"]["Row"][]
  } catch (error) {
    console.error("Error getting expiring licenses:", error)
    return []
  }
}
