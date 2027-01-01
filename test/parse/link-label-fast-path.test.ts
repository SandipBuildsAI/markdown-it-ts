import MarkdownItOriginal from 'markdown-it'
import { describe, expect, it, vi } from 'vitest'
import MarkdownIt from '../../src'
import { PieceTable } from '../../src/experimental'

const cases: Array<{
  name: string
  text: string
  options?: Record<string, unknown>
}> = [
  {
    name: 'plain label',
    text: '[plain label](https://example.com)',
  },
  {
    name: 'escaped closing bracket',
    text: '[escaped \\] bracket](https://example.com)',
  },
  {
    name: 'code span containing closing bracket',
    text: '[`code ]` label](https://example.com)',
  },
  {
    name: 'html span containing closing bracket',
    text: '[<span data-x=\"]\">html</span> label](https://example.com)',
    options: { html: true },
  },
  {
    name: 'nested image inside link label',
    text: '[![alt](https://example.com/a.png)](https://example.com)',
  },
  {
    name: 'nested bracket label',
    text: '[[8]](https://example.com)',
  },
  {
    name: 'balanced bracket text in label',
    text: '[foo [bar] baz](https://example.com)',
  },
  {
    name: 'nested link-like label',
    text: '[foo [bar](https://inner.example)](https://outer.example)',
  },
  {
    name: 'shortcut reference without definition',
    text: '[missing]',
  },
  {
    name: 'full reference without definition',
    text: '[missing][ref]',
  },
  {
    name: 'malformed inline link fallback',
    text: '[label](https://example.com "title"',
  },
  {
    name: 'nested unresolved reference-looking labels',
    text: '[[[[[[[foo]]]]]]]\n\n[*[*[*[*[foo]*]*]*]*]',
  },
  {
    name: 'unclosed outer labels with an inner link',
    text: '[[[foo [bar\\] baz]](url)',
  },
  {
    name: 'nested reference inside a link-like label',
    text: '[[[foo][ref]]](outer)\n\n[ref]: /inner',
  },
  {
    name: 'nested code and image inside a link',
    text: '[[a [`]`] ![alt](img)]](url)',
  },
]

describe('link label fast path parity', () => {
  it.each([256, 128])('avoids rescanning nested labels with %i closing brackets', (closers) => {
    const md = MarkdownIt()
    const text = '['.repeat(256) + 'a' + ']'.repeat(closers)
    const source = new PieceTable(text).view()
    const reads = vi.spyOn(source, 'charCodeAt')
    const searches = vi.spyOn(source, 'indexOf')
    const tokens: any[] = []
    md.inline.parseSource(source, md, {}, tokens)

    expect(md.renderer.render(tokens, md.options, {})).toBe(text)
    expect(reads.mock.calls.length).toBeLessThan(10 * text.length)
    expect(searches.mock.calls.length).toBeLessThanOrEqual(1)
  })

  it('respects the current label boundary when reusing the same inline state', () => {
    const md = MarkdownIt()
    const state = new md.inline.State('[[[a]]]', md, {}, [])
    expect(md.helpers.parseLinkLabel(state, 0, true)).toBe(6)
    state.posMax = 5
    expect(md.helpers.parseLinkLabel(state, 1, true)).toBe(-1)
    state.posMax = 7
    expect(md.helpers.parseLinkLabel(state, 1, true)).toBe(5)
  })

  it('preserves reference handling after a nested backtick label at low maxNesting', () => {
    const md = MarkdownIt({ html: true, maxNesting: 5 })
    expect(md.render('[][[`[`]()`[a]\n\n[a]:b')).toBe('<p>[][<a href="">`[`</a>`[a]</p>\n')
  })

  it('discards label positions when a plugin replaces the inline source', () => {
    const md = MarkdownIt()
    const state = new md.inline.State('[[a]b]', md, {}, [])
    expect(md.helpers.parseLinkLabel(state, 0, true)).toBe(5)
    state.src = '[[ab]]'
    expect(md.helpers.parseLinkLabel(state, 1, true)).toBe(4)
  })

  it('reuses the closing bracket search for nested images', () => {
    const md = MarkdownIt()
    const text = '!['.repeat(32) + 'a' + ']'.repeat(32)
    const source = new PieceTable(text).view()
    const searches = vi.spyOn(source, 'indexOf')
    const tokens: any[] = []
    md.inline.parseSource(source, md, {}, tokens)
    expect(md.renderer.render(tokens, md.options, {})).toBe(text)
    expect(searches.mock.calls.length).toBeLessThanOrEqual(1)
  })

  for (const { name, text, options } of cases) {
    it(`matches markdown-it for ${name}`, () => {
      const ours = MarkdownIt(options ?? {})
      const upstream = new MarkdownItOriginal(options ?? {})

      expect(ours.render(text)).toBe(upstream.render(text))
    })
  }
})
