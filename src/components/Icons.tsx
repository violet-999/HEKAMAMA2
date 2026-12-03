import type { SVGProps, ReactNode } from 'react'

export function Logo({ size = 64, white = false, className = '' }: { size?: number, white?: boolean, className?: string }) {
  const color = white ? '#ffffff' : 'currentColor'
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-label="Heka Logo">
      <circle cx="50" cy="50" r="48" stroke={color} strokeWidth="2" opacity="0.2" />
      <path d="M55 20C55 20 64 22 66 32C68 42 60 48 60 48C60 48 68 52 68 65C68 78 58 82 58 82L60 90H40L42 82C42 82 32 78 32 65C32 52 40 48 40 48C40 48 32 42 34 32C36 22 45 20 45 20Z" fill={color} />
      <path d="M40 55C40 55 45 62 50 62C55 62 58 55 58 55" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <path d="M48 62L50 66L52 62" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export type IconName = 'home' | 'couple' | 'barbie' | 'health' | 'book' | 'moto' | 'user' | 'search' | 'sos' | 'chat' | 'trash' | 'send'

const paths: Record<IconName, ReactNode> = {
  home: <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></>,
  couple: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>,
  barbie: <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />,
  health: <path d="M22 12h-4l-3 9L9 3l-3 9H2" />,
  book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></>,
  moto: <><circle cx="6" cy="17" r="3" /><circle cx="18" cy="17" r="3" /><path d="M6 17h6l4-6h-4l-2-3H6" /><rect x="14" y="5" width="6" height="6" rx="1" /><path d="M17 5V3m-2 4h4" /></>,
  user: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  search: <><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></>,
  sos: <><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></>,
  chat: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  trash: <><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></>,
  send: <><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></>,
}

export function Ico({ name, size = 24, strokeWidth = 2, ...rest }: { name: IconName | string, size?: number, strokeWidth?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      {paths[name as IconName] || paths.health}
    </svg>
  )
}