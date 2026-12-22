import { useState } from 'react'

/** Something that is on or off, and stays so on the next visit. */
export function useSwitch(name: string, first: boolean): [boolean, () => void] {
  const [on, setOn] = useState(() => (localStorage.getItem(name) ?? (first ? 'on' : 'off')) === 'on')
  const toggle = () => {
    localStorage.setItem(name, on ? 'off' : 'on')
    setOn(!on)
  }
  return [on, toggle]
}
