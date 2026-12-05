export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type OutputTypeValue =
  | 'rpp'
  | 'slide'
  | 'soal'
  | 'lks'
  | 'rubrik'
  | 'media'
  | 'remedial'
  | 'enrichment'
  | 'cp_atp'
  | 'atp'
  | 'prota'
  | 'promes'
  | 'silabus'
  | 'modul_ajar'
  | 'lkpd'
  | 'soal_harian'
  | 'asesmen_sumatif'
  | 'soal_sts_sas'
  | 'deskripsi_rapor'
  | 'paket_supervisi'
  | 'template_administrasi'

export interface Database {
  public: {
    Tables: {
      lessons: {
        Row: {
          id: string
          user_id: string
          subject: string
          grade: string
          topic: string
          curriculum: string | null
          standard: string | null
          semester: string | null
          academic_year: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          subject: string
          grade: string
          topic: string
          curriculum?: string | null
          standard?: string | null
          semester?: string | null
          academic_year?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          subject?: string
          grade?: string
          topic?: string
          curriculum?: string | null
          standard?: string | null
          semester?: string | null
          academic_year?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      lesson_outputs: {
        Row: {
          id: string
          lesson_id: string
          type: OutputTypeValue
          content: Json
          version: number
          created_at: string
        }
        Insert: {
          id?: string
          lesson_id: string
          type: OutputTypeValue
          content: Json
          version?: number
          created_at?: string
        }
        Update: {
          id?: string
          lesson_id?: string
          type?: OutputTypeValue
          content?: Json
          version?: number
          created_at?: string
        }
      }
      user_profiles: {
        Row: {
          id: string
          full_name: string | null
          school_name: string | null
          role: 'guru' | 'kepala_sekolah' | 'admin' | 'siswa'
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          school_name?: string | null
          role?: 'guru' | 'kepala_sekolah' | 'admin' | 'siswa'
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          school_name?: string | null
          role?: 'guru' | 'kepala_sekolah' | 'admin' | 'siswa'
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      classes: {
        Row: {
          id: string
          user_id: string
          name: string
          grade: string
          subject: string | null
          semester: string | null
          academic_year: string | null
          homeroom: string | null
          school_name: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          grade: string
          subject?: string | null
          semester?: string | null
          academic_year?: string | null
          homeroom?: string | null
          school_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['classes']['Insert']>
      }
      students: {
        Row: {
          id: string
          class_id: string
          user_id: string
          name: string
          nisn: string | null
          gender: 'L' | 'P' | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          class_id: string
          user_id: string
          name: string
          nisn?: string | null
          gender?: 'L' | 'P' | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['students']['Insert']>
      }
      grades: {
        Row: {
          id: string
          class_id: string
          student_id: string
          user_id: string
          category: string
          score: number | null
          note: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          class_id: string
          student_id: string
          user_id: string
          category: string
          score?: number | null
          note?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['grades']['Insert']>
      }
      attendance: {
        Row: {
          id: string
          class_id: string
          student_id: string
          user_id: string
          date: string
          status: 'hadir' | 'sakit' | 'izin' | 'alpa'
          note: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          class_id: string
          student_id: string
          user_id: string
          date: string
          status?: 'hadir' | 'sakit' | 'izin' | 'alpa'
          note?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['attendance']['Insert']>
      }
      teaching_journals: {
        Row: {
          id: string
          class_id: string
          user_id: string
          date: string
          topic: string
          activity: string | null
          notes: string | null
          follow_up: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          class_id: string
          user_id: string
          date?: string
          topic: string
          activity?: string | null
          notes?: string | null
          follow_up?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['teaching_journals']['Insert']>
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      lesson_type: OutputTypeValue
      user_role: 'guru' | 'kepala_sekolah' | 'admin' | 'siswa'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type Lesson = Database['public']['Tables']['lessons']['Row']
export type LessonInsert = Database['public']['Tables']['lessons']['Insert']
export type LessonOutput = Database['public']['Tables']['lesson_outputs']['Row']
export type LessonOutputInsert = Database['public']['Tables']['lesson_outputs']['Insert']
export type UserProfile = Database['public']['Tables']['user_profiles']['Row']
export type ClassRow = Database['public']['Tables']['classes']['Row']
export type Student = Database['public']['Tables']['students']['Row']
export type Grade = Database['public']['Tables']['grades']['Row']
export type Attendance = Database['public']['Tables']['attendance']['Row']
export type TeachingJournal = Database['public']['Tables']['teaching_journals']['Row']
