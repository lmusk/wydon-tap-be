import pg from 'pg'

import { config } from './config'
const { Pool } = pg

const pool = new Pool({
    connectionString: config.pgDatabaseConnectionString,
    max: 20,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 10000, // 10 seconds
    ssl: config.pgDev
        ? false
        : {
              rejectUnauthorized: false
          }
})

export default pool
