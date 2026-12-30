
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '../lib/supabase'
import type { User, Session } from '@supabase/supabase-js'
import type { Profile } from '../lib/supabase'
import { resetCartForLogout } from './cartStore'


interface AuthState {
  user: User | null
  session: Session | null
  profile: Profile | null
  loading: boolean
  error: string | null

  initialize: () => Promise<void>
  signUpWithPassword: (email: string, password: string) => Promise<{ error: any }>
  signInWithPassword: (email: string, password: string) => Promise<{ error: any }>

  // Phone OTP
  sendPhoneOtp: (phone: string) => Promise<{ error: any }>
  verifyPhoneOtp: (phone: string, token: string) => Promise<{ error: any }>

  // Keep email OTP compatibility
  verifyOtp: (email: string, token: string) => Promise<{ error: any }>

  signOut: () => Promise<void>
  clearError: () => void
  fetchProfile: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      session: null,
      profile: null,
      loading: true,
      error: null,

      // Fetch customer profile
      fetchProfile: async () => {
        const { user } = get()
        if (!user) return

        try {
          const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .maybeSingle()

          if (error) throw error

          set({ profile: data })
        } catch (error: any) {
          console.error('Fetch profile error:', error)
        }
      },

      // Initialize authentication
      initialize: async () => {
        try {
          const {
            data: { session },
            error,
          } = await supabase.auth.getSession()

          if (error) throw error

          set({
            session,
            user: session?.user ?? null,
            loading: false,
          })

          if (session?.user) {
            await get().fetchProfile()
          } else {
            resetCartForLogout()
          }

          supabase.auth.onAuthStateChange(async (event, session) => {
            set({
              session,
              user: session?.user ?? null,
              loading: false,
            })

            if (event === 'SIGNED_IN' && session?.user) {
              const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('id')
                .eq('id', session.user.id)
                .maybeSingle()

              if (profileError) {
                console.error('Profile lookup error:', profileError)
                return
              }

              if (!profile) {
                const { error: insertError } = await supabase
                  .from('profiles')
                  .insert({
                    id: session.user.id,
                    name: session.user.email?.split('@')[0] || 'User',
                  })

                if (insertError) {
                  console.error('Profile creation error:', insertError)
                }
              }

              await get().fetchProfile()
            }

            if (event === 'SIGNED_OUT') {
              set({
                user: null,
                session: null,
                profile: null,
              })

              resetCartForLogout()
            }
          })
        } catch (error: any) {
          console.error('Auth initialization error:', error)
          set({ loading: false, error: error.message })
        }
      },

      // Request phone OTP
      sendPhoneOtp: async (phone: string) => {
        set({ loading: true, error: null })

        try {
          const { error } = await supabase.auth.signInWithOtp({
            phone: phone.trim(),
            options: {
              shouldCreateUser: true,
            },
          })

          if (error) throw error

          set({ loading: false })
          return { error: null }
        } catch (error: any) {
          console.error('Send phone OTP error:', error)
          set({ loading: false, error: error.message })
          return { error }
        }
      },

      // Verify phone OTP
      verifyPhoneOtp: async (phone: string, token: string) => {
        set({ loading: true, error: null })

        try {
          const { data, error } = await supabase.auth.verifyOtp({
            phone: phone.trim(),
            token: token.trim(),
            type: 'sms',
          })

          if (error) throw error

          set({
            session: data.session,
            user: data.user,
          })

          await get().fetchProfile()

          set({ loading: false })
          return { error: null }
        } catch (error: any) {
          console.error('Verify phone OTP error:', error)
          set({ loading: false, error: error.message })
          return { error }
        }
      },

      // Existing email OTP verification
      verifyOtp: async (email: string, token: string) => {
        set({ loading: true, error: null })

        try {
          const { data, error } = await supabase.auth.verifyOtp({
            email,
            token,
            type: 'email',
          })

          if (error) throw error

          set({
            session: data.session,
            user: data.user,
          })

          await get().fetchProfile()

          set({ loading: false })
          return { error: null }
        } catch (error: any) {
          console.error('Verify email OTP error:', error)
          set({ loading: false, error: error.message })
          return { error }
        }
      },

      // Email signup
      signUpWithPassword: async (email: string, password: string) => {
        set({ loading: true, error: null })

        try {
          const { data, error } = await supabase.auth.signUp({
            email: email.trim(),
            password,
          })

          if (error) throw error

          set({
            session: data.session,
            user: data.user,
            loading: false,
          })

          if (data.user && data.session) {
            await get().fetchProfile()
          }

          return { error: null }
        } catch (error: any) {
          set({ loading: false, error: error.message })
          return { error }
        }
      },

      // Email/password login
      signInWithPassword: async (email: string, password: string) => {
        set({ loading: true, error: null })

        try {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          })

          if (error) throw error

          set({
            session: data.session,
            user: data.user,
            loading: false,
          })

          return { error: null }
        } catch (error: any) {
          set({ loading: false, error: error.message })
          return { error }
        }
      },

      // Sign out
      signOut: async () => {
        set({ loading: true, error: null })

        try {
          const { error } = await supabase.auth.signOut()
          if (error) throw error

          set({
            user: null,
            session: null,
            profile: null,
            loading: false,
          })

          resetCartForLogout()
        } catch (error: any) {
          console.error('Sign out error:', error)
          set({ loading: false, error: error.message })
        }
      },

      // Clear errors
      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        session: state.session,
        user: state.user,
        profile: state.profile,
      }),
    }
  )
)
