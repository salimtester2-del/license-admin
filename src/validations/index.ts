import { z } from "zod"

// Admin Schemas
export const AdminRoleSchema = z.enum(["admin", "super_admin"])

export const AdminSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  role: AdminRoleSchema,
  created_at: z.string(),
  updated_at: z.string(),
})

export type Admin = z.infer<typeof AdminSchema>

// License Schemas
export const PlanSchema = z.enum(["free", "pro", "enterprise"])

export const LicenseSchema = z.object({
  id: z.string().uuid(),
  license_key: z.string().min(1),
  customer_name: z.string().min(1),
  email: z.string().email(),
  active: z.boolean(),
  plan: PlanSchema,
  max_devices: z.number().int().positive(),
  devices: z.number().int().nonnegative(),
  expires_at: z.string().datetime().nullable(),
  notes: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
})

export type License = z.infer<typeof LicenseSchema>

export const CreateLicenseSchema = z.object({
  customer_name: z.string().min(1, "Customer name is required"),
  email: z.string().email("Invalid email address"),
  plan: PlanSchema,
  max_devices: z.number().int().positive("Max devices must be at least 1").optional().default(1),
  expires_at: z.string().datetime().nullable().optional(),
  notes: z.string().optional().nullable(),
})

export type CreateLicenseInput = z.infer<typeof CreateLicenseSchema>

export const UpdateLicenseSchema = z.object({
  customer_name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  plan: PlanSchema.optional(),
  max_devices: z.number().int().positive().optional(),
  active: z.boolean().optional(),
  expires_at: z.string().datetime().nullable().optional(),
  notes: z.string().nullable().optional(),
})

export type UpdateLicenseInput = z.infer<typeof UpdateLicenseSchema>

export const GenerateLicenseSchema = z.object({
  prefix: z.string().min(1).max(4).default("AIFA"),
  count: z.number().int().min(1).max(100).default(1),
})

export type GenerateLicenseInput = z.infer<typeof GenerateLicenseSchema>

// License Device
export const LicenseDeviceSchema = z.object({
  id: z.string().uuid(),
  license_id: z.string().uuid(),
  device_id: z.string().min(1),
  device_name: z.string().nullable(),
  last_active_at: z.string(),
  created_at: z.string(),
})

export type LicenseDevice = z.infer<typeof LicenseDeviceSchema>

// License Log
export const LicenseLogSchema = z.object({
  id: z.string().uuid(),
  license_id: z.string().uuid(),
  action: z.string().min(1),
  admin_id: z.string().uuid().nullable(),
  description: z.string().nullable(),
  created_at: z.string(),
})

export type LicenseLog = z.infer<typeof LicenseLogSchema>

// API Responses
export const ApiResponseSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  data: z.unknown().optional(),
})

export type ApiResponse<T = unknown> = {
  success: boolean
  message?: string
  data?: T
}

export const ApiErrorSchema = z.object({
  success: z.literal(false),
  message: z.string(),
  error: z.string().optional(),
})

export type ApiError = z.infer<typeof ApiErrorSchema>

// License Verification (for Chrome Extension)
export const VerifyLicenseSchema = z.object({
  licenseKey: z.string().min(1),
  deviceId: z.string().min(1),
})

export type VerifyLicenseInput = z.infer<typeof VerifyLicenseSchema>

export const VerifyLicenseResponseSchema = z.object({
  valid: z.boolean(),
  active: z.boolean().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
  remainingDevices: z.number().int().nonnegative().optional(),
})

export type VerifyLicenseResponse = z.infer<typeof VerifyLicenseResponseSchema>
