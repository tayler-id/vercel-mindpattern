import { Archivo, IBM_Plex_Mono, Source_Serif_4 } from 'next/font/google'

const archivo = Archivo({
  variable: '--font-archivo',
  subsets: ['latin'],
  axes: ['wdth'],
  display: 'swap',
})
const plexMono = IBM_Plex_Mono({
  variable: '--font-plex-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
})
const sourceSerif = Source_Serif_4({
  variable: '--font-source-serif',
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
})

/** Shared by the root layout and global-error, which replaces that layout. */
export const fontVariables = `${archivo.variable} ${plexMono.variable} ${sourceSerif.variable}`
