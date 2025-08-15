import pino from 'pino'

const logger = pino({
    level: 'info',
    transport: {
        targets: [
            {
                target: 'pino/file', // Logs errors to a file
                level: 'error',
                options: {
                    destination: './error.log'
                }
            },
            {
                target: 'pino/file', // Logs info messages to a separate file
                level: 'info',
                options: {
                    destination: './info.log'
                }
            },
            {
                target: 'pino-pretty', // Pretty-printed logs for console
                level: 'info',
                options: {
                    colorize: true, // Enable colors in console logs
                    translateTime: 'yyyy-mm-dd HH:MM:ss.l' // Custom time format
                }
            }
        ]
    }
})

export default logger
