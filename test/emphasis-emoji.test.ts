import MarkdownItOriginal from 'markdown-it'
import { describe, expect, it } from 'vitest'
import markdownIt from '../src'

describe('emphasis next to emoji', () => {
  const cases: Array<[string, string]> = [
    ['**Well done!**🎉', '<strong>Well done!</strong>🎉'],
    ['🚀**"Ready"**', '🚀<strong>&quot;Ready&quot;</strong>'],
    ['*Really?*😀 yes', '<em>Really?</em>😀 yes'],
    ['__Done__👍', '<strong>Done</strong>👍'],
    ['~~old price!~~🔥', '<s>old price!</s>🔥'],
    // Like any other symbol, an emoji inside the markers does not open emphasis in a word.
    ['a**👍**b', 'a**👍**b'],
    // Letters above U+FFFF are still letters.
    ['**Yes!**𠮷', '**Yes!**𠮷'],
    // Half of a surrogate pair is read as U+FFFD, which is a symbol.
    ['**Yes!**\uD83C', '<strong>Yes!</strong>\uD83C'],
    ['\uDF89**"Yes"**', '\uDF89<strong>&quot;Yes&quot;</strong>'],
  ]

  for (const [source, expected] of cases) {
    it(JSON.stringify(source), () => {
      const html = markdownIt().render(source)

      expect(html).toBe(`<p>${expected}</p>\n`)
      expect(html).toBe(new MarkdownItOriginal().render(source))
    })
  }

  it('gives the same result for streamed text', () => {
    const md = markdownIt({ stream: true })

    md.stream.parse('**Well done!**', {})
    expect(md.stream.parse('**Well done!**🎉', {}).map(token => token.type))
      .toEqual(markdownIt().parse('**Well done!**🎉', {}).map(token => token.type))
    expect(md.render('**Well done!**🎉')).toBe('<p><strong>Well done!</strong>🎉</p>\n')
  })
})
