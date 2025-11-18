export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      employees: {
        Row: {
          id: string
          created_at: string
          name: string
          contact: string
          skill: 'carpenter' | 'helper'
          payment_rate: number
          status: 'active' | 'inactive'
        }
        Insert: {
          id?: string
          created_at?: string
          name: string
          contact: string
          skill: 'carpenter' | 'helper'
          payment_rate: number
          status?: 'active' | 'inactive'
        }
        Update: {
          id?: string
          created_at?: string
          name?: string
          contact?: string
          skill?: 'carpenter' | 'helper'
          payment_rate?: number
          status?: 'active' | 'inactive'
        }
      }
      tasks: {
        Row: {
          id: string
          created_at: string
          title: string
          description: string | null
          employee_id: string
          project_name: string
          due_date: string
          status: 'pending' | 'in_progress' | 'completed'
          started_at: string | null
          completed_at: string | null
          photo_url: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          title: string
          description?: string | null
          employee_id: string
          project_name: string
          due_date: string
          status?: 'pending' | 'in_progress' | 'completed'
          started_at?: string | null
          completed_at?: string | null
          photo_url?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          title?: string
          description?: string | null
          employee_id?: string
          project_name?: string
          due_date?: string
          status?: 'pending' | 'in_progress' | 'completed'
          started_at?: string | null
          completed_at?: string | null
          photo_url?: string | null
        }
      }
      attendance: {
        Row: {
          id: string
          created_at: string
          employee_id: string
          date: string
          punch_in: string
          punch_out: string | null
          hours_worked: number | null
        }
        Insert: {
          id?: string
          created_at?: string
          employee_id: string
          date: string
          punch_in: string
          punch_out?: string | null
          hours_worked?: number | null
        }
        Update: {
          id?: string
          created_at?: string
          employee_id?: string
          date?: string
          punch_in?: string
          punch_out?: string | null
          hours_worked?: number | null
        }
      }
      payments: {
        Row: {
          id: string
          created_at: string
          employee_id: string
          amount: number
          payment_date: string
          period_start: string
          period_end: string
          hours_worked: number
          notes: string | null
          status: 'pending' | 'paid'
        }
        Insert: {
          id?: string
          created_at?: string
          employee_id: string
          amount: number
          payment_date: string
          period_start: string
          period_end: string
          hours_worked: number
          notes?: string | null
          status?: 'pending' | 'paid'
        }
        Update: {
          id?: string
          created_at?: string
          employee_id?: string
          amount?: number
          payment_date?: string
          period_start?: string
          period_end?: string
          hours_worked?: number
          notes?: string | null
          status?: 'pending' | 'paid'
        }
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
  }
}
