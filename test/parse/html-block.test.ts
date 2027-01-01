import MarkdownItOriginal from 'markdown-it'
import { describe, expect, it } from 'vitest'
import MarkdownIt from '../../src'

describe('html blocks', () => {
  const cases: Record<string, string> = {
    'a comment with a blank line in a list item': '- item\n\n  <!-- a\n\n  b -->\n\n  text',
    'a pre with a blank line in an ordered list': '1. step\n\n   <pre>\n   a\n\n   b\n   </pre>\n2. next',
    'a comment with Markdown in a nested list': '- a\n  - <!-- x\n\n    # y\n\n    - z\n    -->\n  - b',
    'a comment in a list in a block quote': '> - <!-- a\n>\n>   b -->\n> - c',
    'an open comment at the end of a list item': '- <!-- a\n\nb -->\n\ntext',
    'a div in a list item, which ends at a blank line': '- <div>\n  *a*\n\n  *b*\n  </div>',
  }

  for (const [name, text] of Object.entries(cases)) {
    it(`matches markdown-it for ${name}`, () => {
      const html = new MarkdownItOriginal({ html: true }).render(text)

      expect(MarkdownIt({ html: true }).render(text)).toBe(html)
    })
  }

  it('does not show the rest of a comment in a list item', () => {
    const html = MarkdownIt({ html: true }).render('- item\n\n  <!-- a\n\n  hidden -->')

    expect(html).toBe('<ul>\n<li>\n<p>item</p>\n<!-- a\n\nhidden --></li>\n</ul>\n')
  })

  it('does not put a lowercase doctype into a paragraph', () => {
    const md = MarkdownIt({ html: true })

    expect(md.render('<!doctype html>\n\n*a*')).toBe('<!doctype html>\n<p><em>a</em></p>\n')
    expect(md.render('a\n<!doctype html>\nb')).toBe('<p>a</p>\n<!doctype html>\n<p>b</p>\n')
  })

  it('gives the same result while the comment is streamed', () => {
    const text = '- item\n\n  <!-- a\n\n  hidden -->\n\n  text\n- next\n'
    const options = { html: true, stream: true }
    const stream = MarkdownIt(options)

    for (let end = 1; end <= text.length; end++) {
      const part = text.slice(0, end)
      const tokens = stream.stream.parse(part, {})

      expect(stream.renderer.render(tokens, stream.options, {})).toBe(MarkdownIt({ html: true }).render(part))
    }
  })
})
