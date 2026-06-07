import { supabaseServer } from "@/lib/supabase-server"
import { Database } from "@/types/database.types"

export async function registerDevice(
  licenseId: string,
  deviceId: string,
  deviceName?: string
) {
  try {
    // Check if device is already registered
    const { data: existingDevice } = await supabaseServer
      .from("license_devices")
      .select("*")
      .eq("license_id", licenseId)
      .eq("device_id", deviceId)
      .single()

    if (existingDevice) {
      // Update last_active_at
      const { data, error } = await supabaseServer
        .from("license_devices")
        .update({
          last_active_at: new Date().toISOString(),
        })
        .eq("id", existingDevice.id)
        .select()
        .single()

      if (error) throw error
      return data as Database["public"]["Tables"]["license_devices"]["Row"]
    }

    // Register new device
    const { data, error } = await supabaseServer
      .from("license_devices")
      .insert({
        license_id: licenseId,
        device_id: deviceId,
        device_name: deviceName,
      })
      .select()
      .single()

    if (error) throw error

    // Increment devices count on license
    const license = await supabaseServer
      .from("licenses")
      .select("devices")
      .eq("id", licenseId)
      .single()

    if (!license.error && license.data) {
      await supabaseServer
        .from("licenses")
        .update({
          devices: (license.data.devices || 0) + 1,
        })
        .eq("id", licenseId)
    }

    return data as Database["public"]["Tables"]["license_devices"]["Row"]
  } catch (error) {
    console.error("Error registering device:", error)
    throw error
  }
}

export async function getDevicesForLicense(licenseId: string) {
  try {
    const { data, error } = await supabaseServer
      .from("license_devices")
      .select("*")
      .eq("license_id", licenseId)
      .order("created_at", { ascending: false })

    if (error) throw error

    return data as Database["public"]["Tables"]["license_devices"]["Row"][]
  } catch (error) {
    console.error("Error getting devices for license:", error)
    return []
  }
}

export async function removeDevice(deviceId: string, licenseId: string) {
  try {
    const { error } = await supabaseServer
      .from("license_devices")
      .delete()
      .eq("id", deviceId)
      .eq("license_id", licenseId)

    if (error) throw error

    // Decrement devices count on license
    const license = await supabaseServer
      .from("licenses")
      .select("devices")
      .eq("id", licenseId)
      .single()

    if (!license.error && license.data) {
      await supabaseServer
        .from("licenses")
        .update({
          devices: Math.max(0, (license.data.devices || 1) - 1),
        })
        .eq("id", licenseId)
    }

    return true
  } catch (error) {
    console.error("Error removing device:", error)
    throw error
  }
}

export async function resetAllDevices(licenseId: string) {
  try {
    // Delete all devices
    const { error } = await supabaseServer
      .from("license_devices")
      .delete()
      .eq("license_id", licenseId)

    if (error) throw error

    // Reset devices count to 0
    await supabaseServer
      .from("licenses")
      .update({
        devices: 0,
      })
      .eq("id", licenseId)

    return true
  } catch (error) {
    console.error("Error resetting all devices:", error)
    throw error
  }
}
