import { Context } from '../index.js'

export const getBotLanguage = (ctx: Context) => {
    //return (ctx.from.language_code ?? 'ru') === 'ru' ? 'ru' : 'en'
    return 'en'
}
