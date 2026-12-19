import type { ForwardRefExoticComponent, RefAttributes } from 'react'

export type SextonHandle = { play: (clip: string) => void }

declare const SextonCharacter: ForwardRefExoticComponent<
  { url?: string; state?: string; moveWithClip?: boolean; pointerLook?: boolean; position?: [number, number, number] } & RefAttributes<SextonHandle>
>
export default SextonCharacter
