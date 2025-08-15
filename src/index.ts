import JSONBig from 'json-bigint'

// import { startBot } from './bot'
import { config } from './config'
import { setupFastify } from './fastify'
import checkFlash from './pipelines/checkFlash'
import checkTask from './pipelines/checkTask'
import { initRoutes } from './routes/v1'
import initSocket from './socket/socket'
import { leaderboardSetup } from './routes/v1/leaderboard/get/leaderboard.get.handler'

JSON.parse = JSONBig.parse
JSON.stringify = JSONBig.stringify

export const fastify = setupFastify()

async function main() {
    initRoutes(fastify)
    initSocket(fastify)
    // startBot()
    leaderboardSetup()

    checkFlash.check(fastify)
    checkTask.checkTask()

    fastify.listen(
        {
            host: '0.0.0.0',
            port: config.serverPort
        },
        (err, _address) => {
            if (err) {
                fastify.log.error(err)
                process.exit(1)
            }
            console.log(`Server is running on port ${config.serverPort}`)
        }
    )
}

main()
