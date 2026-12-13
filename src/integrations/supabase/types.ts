export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      campaigns: {
        Row: {
          clicks: number
          content: string | null
          created_at: string
          enquiries_generated: number
          id: string
          name: string
          objective: string
          platform: string
          reach: number
        }
        ComputedFields: never
        Insert: {
          clicks?: number
          content?: string | null
          created_at?: string
          enquiries_generated?: number
          id?: string
          name: string
          objective: string
          platform: string
          reach?: number
        }
        Update: {
          clicks?: number
          content?: string | null
          created_at?: string
          enquiries_generated?: number
          id?: string
          name?: string
          objective?: string
          platform?: string
          reach?: number
        }
        Relationships: []
      }
      enquiries: {
        Row: {
          category: string
          contact_method: string
          country: string
          created_at: string
          email: string
          id: string
          last_contacted_at: string | null
          message: string | null
          name: string
          notes: string | null
          phone: string | null
          preferred_language: string | null
          source: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          contact_method?: string
          country: string
          created_at?: string
          email: string
          id?: string
          last_contacted_at?: string | null
          message?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          preferred_language?: string | null
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          category?: string
          contact_method?: string
          country?: string
          created_at?: string
          email?: string
          id?: string
          last_contacted_at?: string | null
          message?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          preferred_language?: string | null
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      quotations: {
        Row: {
          accreditation: string | null
          category: string
          city: string
          country: string
          created_at: string
          estimated_cost_usd: number
          hospital_name: string
          id: string
          included_services: string[]
          notes: string | null
          stay_days: number
          valid_until: string
        }
        ComputedFields: never
        Insert: {
          accreditation?: string | null
          category: string
          city: string
          country: string
          created_at?: string
          estimated_cost_usd: number
          hospital_name: string
          id?: string
          included_services?: string[]
          notes?: string | null
          stay_days?: number
          valid_until: string
        }
        Update: {
          accreditation?: string | null
          category?: string
          city?: string
          country?: string
          created_at?: string
          estimated_cost_usd?: number
          hospital_name?: string
          id?: string
          included_services?: string[]
          notes?: string | null
          stay_days?: number
          valid_until?: string
        }
        Relationships: []
      }
      travel_cases: {
        Row: {
          accommodation: string
          airport_pickup: string
          arrival_date: string | null
          consultation_status: string
          created_at: string
          destination: string
          id: string
          patient_name: string
          travel_status: string
          visa_checklist: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          accommodation?: string
          airport_pickup?: string
          arrival_date?: string | null
          consultation_status?: string
          created_at?: string
          destination: string
          id?: string
          patient_name: string
          travel_status?: string
          visa_checklist?: NonNullable<Json>
        }
        Update: {
          accommodation?: string
          airport_pickup?: string
          arrival_date?: string | null
          consultation_status?: string
          created_at?: string
          destination?: string
          id?: string
          patient_name?: string
          travel_status?: string
          visa_checklist?: NonNullable<Json>
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
