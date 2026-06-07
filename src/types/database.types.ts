export type Database = {
  public: {
    Tables: {
      admins: {
        Row: {
          id: string
          email: string
          role: "admin" | "super_admin"
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          role: "admin" | "super_admin"
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          role?: "admin" | "super_admin"
          created_at?: string
          updated_at?: string
        }
      }
      licenses: {
        Row: {
          id: string
          license_key: string
          customer_name: string
          email: string
          active: boolean
          plan: "free" | "pro" | "enterprise"
          max_devices: number
          devices: number
          expires_at: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          license_key: string
          customer_name: string
          email: string
          active?: boolean
          plan: "free" | "pro" | "enterprise"
          max_devices?: number
          devices?: number
          expires_at?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          license_key?: string
          customer_name?: string
          email?: string
          active?: boolean
          plan?: "free" | "pro" | "enterprise"
          max_devices?: number
          devices?: number
          expires_at?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      license_logs: {
        Row: {
          id: string
          license_id: string
          action: string
          admin_id: string | null
          description: string | null
          created_at: string
        }
        Insert: {
          id?: string
          license_id: string
          action: string
          admin_id?: string | null
          description?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          license_id?: string
          action?: string
          admin_id?: string | null
          description?: string | null
          created_at?: string
        }
      }
      license_devices: {
        Row: {
          id: string
          license_id: string
          device_id: string
          device_name: string | null
          last_active_at: string
          created_at: string
        }
        Insert: {
          id?: string
          license_id: string
          device_id: string
          device_name?: string | null
          last_active_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          license_id?: string
          device_id?: string
          device_name?: string | null
          last_active_at?: string
          created_at?: string
        }
      }
    }
    Views: {}
    Functions: {}
    Enums: {}
  }
}
