/**
 * Generate secure random license keys
 * Format: AIFA-XXXX-XXXX-XXXX
 */

function generateRandomString(length: number): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  let result = ""
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

/**
 * Generate a single license key
 */
export function generateLicenseKey(prefix: string = "AIFA"): string {
  const segments = [prefix, generateRandomString(4), generateRandomString(4), generateRandomString(4)]
  return segments.join("-")
}

/**
 * Generate multiple license keys
 */
export function generateMultipleLicenseKeys(
  count: number,
  prefix: string = "AIFA"
): string[] {
  const keys: string[] = []
  const usedKeys = new Set<string>()

  for (let i = 0; i < count; i++) {
    let key = generateLicenseKey(prefix)

    // Ensure uniqueness (very unlikely, but just in case)
    while (usedKeys.has(key)) {
      key = generateLicenseKey(prefix)
    }

    usedKeys.add(key)
    keys.push(key)
  }

  return keys
}

/**
 * Validate license key format
 */
export function isValidLicenseFormat(licenseKey: string): boolean {
  // Format: XXXX-XXXX-XXXX-XXXX
  const pattern = /^[A-Z0-9]{1,4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/
  return pattern.test(licenseKey)
}
