import { defineConfig } from 'tsup'

export default defineConfig({
    entry: {
        index: 'src/index.ts',
        bot: 'src/bot/index.ts'
    },
    splitting: false,
    sourcemap: true,
    clean: true
})
