import { getLicenseByKey, getExpiredLicenses } from "@/server/licenses"
import { getDevicesForLicense, registerDevice } from "@/server/devices"
import { Database } from "@/types/database.types"

export interface LicenseStatus {
  valid: boolean
  active: boolean
  message: string
  expiresAt: string | null
  remainingDevices: number
  isExpired: boolean
}

/**
 * Verify license key and check if it's valid
 */
export async function verifyLicense(
  licenseKey: string,
  deviceId: string
): Promise<LicenseStatus> {
  try {
    const license = await getLicenseByKey(licenseKey)

    if (!license) {
      return {
        valid: false,
        active: false,
        message: "License not found",
        expiresAt: null,
        remainingDevices: 0,
        isExpired: false,
      }
    }

    // Check if license is active
    if (!license.active) {
      return {
        valid: false,
        active: false,
        message: "License is disabled",
        expiresAt: license.expires_at,
        remainingDevices: Math.max(0, license.max_devices - license.devices),
        isExpired: license.expires_at ? new Date(license.expires_at) < new Date() : false,
      }
    }

    // Check if license is expired
    if (license.expires_at) {
      const expiresDate = new Date(license.expires_at)
      if (expiresDate < new Date()) {
        return {
          valid: false,
          active: false,
          message: "License has expired",
          expiresAt: license.expires_at,
          remainingDevices: 0,
          isExpired: true,
        }
      }
    }

    // Check device limit
    const devices = await getDevicesForLicense(license.id)
    const deviceExists = devices.some((d) => d.device_id === deviceId)

    if (!deviceExists && devices.length >= license.max_devices) {
      return {
        valid: false,
        active: true,
        message: "Device limit exceeded",
        expiresAt: license.expires_at,
        remainingDevices: 0,
        isExpired: false,
      }
    }

    // Register or update device
    if (!deviceExists) {
      await registerDevice(license.id, deviceId)
    }

    return {
      valid: true,
      active: true,
      message: "License is valid",
      expiresAt: license.expires_at,
      remainingDevices: Math.max(0, license.max_devices - devices.length - (deviceExists ? 0 : 1)),
      isExpired: false,
    }
  } catch (error) {
    console.error("Error verifying license:", error)
    return {
      valid: false,
      active: false,
      message: "Error verifying license",
      expiresAt: null,
      remainingDevices: 0,
      isExpired: false,
    }
  }
}

/**
 * Get license statistics
 */
export async function getLicenseStats() {
  try {
    const { licenses, count } = await import("@/server/licenses").then((m) =>
      m.getAllLicenses(10000, 0)
    )

    const now = new Date()
    const expiredLicenses = licenses.filter((l) => l.expires_at && new Date(l.expires_at) < now)
    const activeLicenses = licenses.filter((l) => l.active)
    const disabledLicenses = licenses.filter((l) => !l.active)

    const totalDevices = licenses.reduce((sum, l) => sum + l.devices, 0)

    // Count new licenses today
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const newLicensesToday = licenses.filter(
      (l) => new Date(l.created_at) >= today
    ).length

    return {
      totalLicenses: count,
      activeLicenses: activeLicenses.length,
      expiredLicenses: expiredLicenses.length,
      disabledLicenses: disabledLicenses.length,
      totalDevices,
      newLicensesToday,
    }
  } catch (error) {
    console.error("Error getting license stats:", error)
    return {
      totalLicenses: 0,
      activeLicenses: 0,
      expiredLicenses: 0,
      disabledLicenses: 0,
      totalDevices: 0,
      newLicensesToday: 0,
    }
  }
}
