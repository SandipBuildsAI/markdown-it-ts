import MarkdownItOriginal from 'markdown-it'
import footnote from 'markdown-it-footnote'
import { describe, expect, it } from 'vitest'
import MarkdownIt from '../../src'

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
