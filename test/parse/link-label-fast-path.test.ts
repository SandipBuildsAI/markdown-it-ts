import MarkdownItOriginal from 'markdown-it'
import footnote from 'markdown-it-footnote'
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
  {
    name: 'shortcut reference inside an inline link',
    text: '[see the [docs] here](/page)\n\n[docs]: /docs',
  },
  {
    name: 'shortcut reference inside a full reference',
    text: '[see the [docs] here][page]\n\n[docs]: /docs\n\n[page]: /page',
  },
  {
    name: 'bracket text inside a link when another reference exists',
    text: '[see [1] here](/page) and [docs]\n\n[docs]: /docs',
  },
  {
    name: 'shortcut reference inside an image',
    text: '![see the [docs] here](/page.png)\n\n[docs]: /docs',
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

  it('does not put a link into another link', () => {
    const html = MarkdownIt().render('[see the [docs] here](/page)\n\n[docs]: /docs')

    expect(html).toBe('<p>[see the <a href="/docs">docs</a> here](/page)</p>\n')
  })

  it('matches markdown-it for a footnote inside a link', () => {
    const text = '[see the note [^1]](/page)\n\n[^1]: Some text.'

    expect(MarkdownIt().use(footnote).render(text))
      .toBe(new MarkdownItOriginal().use(footnote).render(text))
  })

  it('lets a plugin rule hide brackets inside a link', () => {
    const math = (md: any) => {
      md.inline.ruler.after('escape', 'math', (state: any, silent: boolean) => {
        const end = state.src[state.pos] === '$' ? state.src.indexOf('$', state.pos + 1) : -1
        if (end < 0)
          return false
        if (!silent)
          state.push('code_inline', 'code', 0).content = state.src.slice(state.pos + 1, end)
        state.pos = end + 1
        return true
      })
    }
    const text = '[the range $(0, 1]$](/page)'
    const html = MarkdownIt().use(math).render(text)

    expect(html).toBe('<p><a href="/page">the range <code>(0, 1]</code></a></p>\n')
    expect(html).toBe(new MarkdownItOriginal().use(math).render(text))
  })
})
