export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          name: string | null
          username: string | null
          outfit_style: string | null
          photo_url: string | null
          gender: string | null
          sizes: Record<string, any> | null
          phone_number: string | null
          phone_country_code: string | null
          region: string | null
          onboarding_completed: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          name?: string | null
          username?: string | null
          outfit_style?: string | null
          photo_url?: string | null
          gender?: string | null
          sizes?: Record<string, any> | null
          phone_number?: string | null
          phone_country_code?: string | null
          region?: string | null
          onboarding_completed?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string | null
          username?: string | null
          outfit_style?: string | null
          photo_url?: string | null
          gender?: string | null
          sizes?: Record<string, any> | null
          phone_number?: string | null
          phone_country_code?: string | null
          region?: string | null
          onboarding_completed?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      posts: {
        Row: {
          id: string
          creator_id: string | null
          media_type: 'image' | 'video'
          media_url: string
          caption: string | null
          likes_count: number
          comments_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          creator_id?: string | null
          media_type: 'image' | 'video'
          media_url: string
          caption?: string | null
          likes_count?: number
          comments_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          creator_id?: string | null
          media_type?: 'image' | 'video'
          media_url?: string
          caption?: string | null
          likes_count?: number
          comments_count?: number
          created_at?: string
          updated_at?: string
        }
      }
      likes: {
        Row: {
          id: string
          user_id: string | null
          post_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          post_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          post_id?: string | null
          created_at?: string
        }
      }
      comments: {
        Row: {
          id: string
          user_id: string | null
          post_id: string | null
          content: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          post_id?: string | null
          content: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          post_id?: string | null
          content?: string
          created_at?: string
          updated_at?: string
        }
      }
      follows: {
        Row: {
          id: string
          follower_id: string | null
          followed_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          follower_id?: string | null
          followed_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          follower_id?: string | null
          followed_id?: string | null
          created_at?: string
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