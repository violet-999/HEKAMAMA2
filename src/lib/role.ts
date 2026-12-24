import { supabase } from './supabase'

export type Role =
  | 'super_admin' | 'admin'
  | 'mother' | 'girl' | 'husband'
  | 'nurse' | 'midwife' | 'doctor' | 'community_health_worker'
  | 'motorcycle_driver' | 'moto'

export async function getCurrentRole(): Promise<Role> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return 'mother'

  const { data } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle()

  if (data?.role) return data.role as Role

  // Fallback for old accounts without a user_roles row
  const meta = user.user_metadata?.role
  if (meta === 'nurse' || meta === 'midwife' || meta === 'doctor') return meta
  if (meta === 'moto') return 'moto'
  if (meta === 'girl') return 'girl'
  if (meta === 'husband') return 'husband'
  return 'mother'
}

export function isAdminRole(r: Role): boolean {
  return r === 'super_admin' || r === 'admin'
}
export function isProfessionalRole(r: Role): boolean {
  return r === 'nurse' || r === 'midwife' || r === 'doctor' || r === 'community_health_worker'
}
export function isDriverRole(r: Role): boolean {
  return r === 'moto' || r === 'motorcycle_driver'
}