import * as Opentype from 'opentype.js'

const parseOpentypeFont = Opentype.parse ?? Opentype.default?.parse

export default parseOpentypeFont
