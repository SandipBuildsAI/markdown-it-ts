import type { LinkLabelCache } from '../parse/parser_inline/state_inline'

const FALLBACK_TO_INLINE_SCAN = -2

// Only valid for the built-in inline rules: a plugin can add syntax that contains brackets.
function scanPlainLinkLabel(cache: LinkLabelCache, start: number, disableNested: boolean, hasReferences: boolean): number {
  const { src, max } = cache
  let openers: number[] | undefined
  if (disableNested) {
    const end = cache.ends?.get(start)
    if (end !== undefined)
      return end
  }

  let level = 1
  let pos = start + 1

  while (pos < max) {
    const marker = src.charCodeAt(pos)

    if (marker === 0x5D /* ] */) {
      level--
      if (level === 0)
        return pos
      if (openers && cache.ends) {
        cache.ends.set(openers.pop()!, pos)
        const next = pos + 1 < max ? src.charCodeAt(pos + 1) : 0
        // `[foo]` can be a reference link, and a link can't contain another link.
        if (hasReferences || next === 0x28 /* ( */ || next === 0x5B /* [ */)
          break
      }
      pos++
      continue
    }

    if (marker === 0x5C /* \ */) {
      pos += 2
      continue
    }

    // These constructs can legally contain `]` before the label closes.
    if (marker === 0x60 /* ` */ || marker === 0x3C /* < */)
      break

    // Images need the inline scanner to preserve nested-link rules.
    if (marker === 0x21 /* ! */ && pos + 1 < max && src.charCodeAt(pos + 1) === 0x5B /* [ */)
      break

    if (marker === 0x5B /* [ */) {
      if (disableNested) {
        cache.ends ??= new Map()
        openers ??= []
        openers.push(pos)
      }
      level++
      pos++
      continue
    }

    pos++
  }

  // Cache only the plain scan result. Inline rules still run in their original context.
  const result = pos < max ? FALLBACK_TO_INLINE_SCAN : -1
  if (openers && cache.ends) {
    for (const opener of openers)
      cache.ends.set(opener, result)
  }
  return result
}

export function parseLinkLabel(state: any, start: number, disableNested?: boolean): number {
  let level = 1
  let found = false
  let marker
  let prevPos
  const src = state.src
  const max = state.posMax
  const oldPos = state.pos
  const noCloseFrom = state.linkLabelNoCloseFrom

  if (noCloseFrom >= 0 && start + 1 >= noCloseFrom)
    return -1

  let cache = state.linkLabelCache
  if (!cache || cache.src !== src || cache.max !== max) {
    cache = { src, max, nextClose: -1 }
    state.linkLabelCache = cache
  }

  if (cache.nextClose <= start) {
    const nextClose = src.indexOf(']', start + 1)
    if (nextClose < 0 || nextClose >= max) {
      state.linkLabelNoCloseFrom = start + 1
      return -1
    }
    cache.nextClose = nextClose
  }

  if (state.md.inline.isDefaultRuleset()) {
    const fastLabelEnd = scanPlainLinkLabel(cache, start, !!disableNested, !!state.env?.references)
    if (fastLabelEnd !== FALLBACK_TO_INLINE_SCAN)
      return fastLabelEnd
  }

  state.pos = start + 1

  while (state.pos < max) {
    marker = src.charCodeAt(state.pos)
    if (marker === 0x5D /* ] */) {
      level--
      if (level === 0) {
        found = true
        break
      }
    }
    prevPos = state.pos
    state.md.inline.skipToken(state)
    if (marker === 0x5B /* [ */) {
      if (prevPos === state.pos - 1) {
        level++
      }
      else if (disableNested) {
        state.pos = oldPos
        return -1
      }
    }
  }

  let labelEnd = -1
  if (found)
    labelEnd = state.pos
  state.pos = oldPos
  return labelEnd
}

export default parseLinkLabel
