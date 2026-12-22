import { expect, it } from 'vitest'
import { address, readAddress } from './address'
import { isLang } from './engine/language'
import { catalog } from './episodes/catalog'

const read = (pathname: string, hash = '') => readAddress({ pathname, hash })

it('writes addresses', () => {
  expect(address('en')).toBe('/')
  expect(address('tr')).toBe('/tr')
  expect(address('en', 'backend/cache')).toBe('/backend/cache')
  expect(address('tr', 'backend/cache')).toBe('/tr/backend/cache')
})

it('reads them again', () => {
  expect(read('/')).toEqual({ path: '' })
  expect(read('/tr')).toEqual({ lang: 'tr', path: '' })
  expect(read('/backend/cache')).toEqual({ path: 'backend/cache' })
  expect(read('/tr/backend/cache/')).toEqual({ lang: 'tr', path: 'backend/cache' })
})

it('still understands the old links', () => {
  expect(read('/', '#/backend/cache')).toEqual({ path: 'backend/cache' })
})

it('has no category that looks like a language', () => {
  for (const { slug } of catalog) expect(isLang(slug)).toBe(false)
})
