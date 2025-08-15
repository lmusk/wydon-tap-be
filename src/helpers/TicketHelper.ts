import pool from '../pg.js'

const getUnSoldCountOfFlash = async (dbname: string, tgid: string, status: string = '') => {
    try {
        const soldTickets = await pool.query(`SELECT COUNT(*) FROM ${dbname} WHERE sold_to = $1 AND status = $2;`, [tgid, 'sold'])
        const sold = Number(soldTickets.rows[0].count)

        if (status === 'end') {
            const unsoldTickets = await pool.query(`SELECT COUNT(*) FROM ${dbname} WHERE status != $1;`, ['sold'])
            const unsold = Number(unsoldTickets.rows[0].count)
            return { unsold, sold, available: 0 }
        } else {
            const unsoldTickets = await pool.query(`SELECT COUNT(*) FROM ${dbname} WHERE status != $1;`, ['sold'])
            const unsold = Number(unsoldTickets.rows[0].count)
            const unsoldAvailableTickets = await pool.query(`SELECT COUNT(*) FROM ${dbname} WHERE status = $1;`, ['free'])
            const available = Number(unsoldAvailableTickets.rows[0].count)
            return { unsold, sold, available }
        }
    } catch (error) {
        // Made this function because of old flashs
        const soldTickets = await pool.query(`SELECT COUNT(*) FROM ${dbname} WHERE sold_to = $1;`, [tgid])
        const sold = Number(soldTickets.rows[0].count)
        const unsoldTickets = await pool.query(`SELECT COUNT(*) FROM ${dbname} WHERE sold_to IS NULL;`)
        const unsold = Number(unsoldTickets.rows[0].count)
        return { unsold, sold, available: 0 }
    }
}
const getUnSoldCountInProgress = async (dbname: string) => {
    const unsoldTickets = await pool.query(`SELECT COUNT(*) FROM ${dbname} WHERE sold_to IS NULL AND status != $1;`, ['sold'])
    const unsoldCount = Number(unsoldTickets.rows[0].count)
    return unsoldCount
}
const getUnSoldCountOfReserve = async (dbname: string, tgid: string) => {
    const soldTickets = await pool.query(`SELECT COUNT(*) FROM ${dbname} WHERE sold_to = $1 AND status != $2;`, [tgid, 'sold'])
    const sold = Number(soldTickets.rows[0].count)
    const unsoldAvailableTickets = await pool.query(`SELECT COUNT(*) FROM ${dbname} WHERE status = $1;`, ['free'])
    const available = Number(unsoldAvailableTickets.rows[0].count)
    return { sold, available }
}
const getSoldCountForUser = async (dbname: string, tgid: string) => {
    try {
        const unsoldTickets = await pool.query(`SELECT COUNT(*) FROM ${dbname} WHERE sold_to = $1 AND status != $2;`, [tgid, 'sold'])
        const unsoldCount = Number(unsoldTickets.rows[0].count)
        return unsoldCount
    } catch (error) {
        // this is for old flashs
        const unsoldTickets = await pool.query(`SELECT COUNT(*) FROM ${dbname} WHERE sold_to = $1;`, [tgid])
        const unsoldCount = Number(unsoldTickets.rows[0].count)
        return unsoldCount
    }
}
const getUnSoldCountOfBuy = async (dbname: string, tgid: string, count: number) => {
    const soldTickets = await pool.query(`SELECT COUNT(*) FROM ${dbname} WHERE sold_to = $1 AND status = $2;`, [tgid, 'sold'])
    const sold = Number(soldTickets.rows[0].count)
    const unsoldAvailableTickets = await pool.query(`SELECT COUNT(*) FROM ${dbname} WHERE status != $1;`, ['sold'])
    const available = Number(unsoldAvailableTickets.rows[0].count)
    // const unsoldTickets = await pool.query(`SELECT * FROM ${dbname} WHERE status = $1 ORDER BY RANDOM() LIMIT $2;`, ['reserved', count])
    const unsoldTickets = await pool.query(`        
        WITH ReservedTickets AS (
            SELECT *, $1 AS order_col
            FROM ${dbname}
            WHERE status = $1
            ORDER BY RANDOM()
            LIMIT $3
        ),
        FreeTickets AS (
            SELECT *, $2 AS order_col
            FROM ${dbname}
            WHERE status = $2
            ORDER BY RANDOM()
            LIMIT ($3 - (SELECT COUNT(*) FROM ReservedTickets))
        )
        SELECT * FROM ReservedTickets
        UNION ALL
        SELECT * FROM FreeTickets
        LIMIT $3;
    `, ['reserved', 'free', count])

    return { sold, available, unsoldTickets: unsoldTickets.rows }
}
// const getUnSoldCountOfBuyForBot = async (dbname: string, tgid: string, count: number) => {
//     const soldTickets = await pool.query(`SELECT COUNT(*) FROM ${dbname} WHERE sold_to = $1 AND status = $2;`, [tgid, 'sold'])
//     const sold = Number(soldTickets.rows[0].count)
//     const unsoldAvailableTickets = await pool.query(`SELECT COUNT(*) FROM ${dbname} WHERE status != $1;`, ['sold'])
//     const available = Number(unsoldAvailableTickets.rows[0].count)
//     const unsoldTickets = await pool.query(`SELECT * FROM ${dbname} WHERE status != $1 ORDER BY RANDOM() LIMIT $2;`, ['sold', count])
//     return { sold, available, unsoldTickets: unsoldTickets.rows }
// }
const sellTicket = async (dbname: string, ticket_id: number, sold_to: number) => {
    const unsoldTickets = await pool.query(`UPDATE ${dbname} SET sold_to = $1, status = $2 WHERE ticket_id = $3;`, [
        sold_to,
        'sold',
        ticket_id
    ])
    return unsoldTickets.rows
}
const getWinningTickets = async (dbname: string, winner_num: number, draw: number) => {
    let query = ''
    if (draw === 1) {
        query = `SELECT * FROM ${dbname} ORDER BY RANDOM() LIMIT $1;`
    } else {
        query = `SELECT * FROM ${dbname} WHERE sold_to IS NOT NULL ORDER BY RANDOM() LIMIT $1;`
    }
    const vincitore = await pool.query(query, [winner_num])
    return vincitore.rows
}
const updateReservedTicketStatus = async (dbname: string) => {
    const timestamp = Math.ceil(new Date().valueOf() / 1000 - 120)
    await pool.query(`UPDATE ${dbname} SET status = $1 WHERE timestamp < $2 AND status = $3;`, ['free', timestamp, 'reserved']);
    return true;
}
const ticketReserve = async (dbname: string, count: number, status: string, target: string) => {
    const query = `SELECT * FROM ${dbname} WHERE sold_to IS NULL AND status = $1 ORDER BY RANDOM() LIMIT $2`;
    const unsoldTickets = await pool.query(query, [status, count]);
    if (unsoldTickets.rows.length > 0) {
        const timestamp = Math.ceil(new Date().valueOf() / 1000)
        for (const item of unsoldTickets.rows) {
            await pool.query(`UPDATE ${dbname} SET status = $1, timestamp = $2 WHERE ticket_id = $3`, [target, timestamp, item.ticket_id])
        }
        return true;
    } else {
        return false;
    }
}

const getUsdtTonAmounts = async (flash_id: string) => {
    const soldAmounts = await pool.query(`
        WITH ordered_rows AS (
            SELECT DISTINCT ON (timestamp) *
            FROM fl_ticket_histories
            WHERE flash_id = $1 AND (type = 'usdt' OR type = 'ton')
            ORDER BY timestamp, id
        ),
        total_counts AS (
            SELECT 
                sold_to AS sold_to_total,
                COUNT(*) AS total_count
            FROM 
                fl_ticket_histories
            WHERE 
                flash_id = $1 AND (type = 'usdt' OR type = 'ton')
            GROUP BY 
                sold_to
        ),
        free_counts AS (
            SELECT 
                sold_to AS sold_to_free,
                COUNT(*) AS free_count
            FROM 
                fl_ticket_histories
            WHERE 
                flash_id = $1 AND (type = 'usdt' OR type = 'ton') AND amount = 0
            GROUP BY 
                sold_to
        )
        SELECT
            u."tgId" AS sold_to,
            SUM(CASE WHEN ors.type = 'usdt' THEN ors.amount ELSE 0 END) AS total_usdt,
            SUM(CASE WHEN ors.type = 'ton' THEN ors.amount ELSE 0 END) AS total_ton,
            u."invitedTgId",
            COALESCE(tc.total_count, 0) AS total_count,
            COALESCE(fc.free_count, 0) AS free_count
        FROM 
            ordered_rows ors
        JOIN 
            users u ON ors.sold_to = u."tgId"
        LEFT JOIN 
            total_counts tc ON u."tgId" = tc.sold_to_total
        LEFT JOIN 
            free_counts fc ON u."tgId" = fc.sold_to_free
        GROUP BY 
            u."tgId", u."invitedTgId", tc.total_count, fc.free_count;
    `, [flash_id]);

    const soldCount = await pool.query(`
        SELECT COUNT(*) FROM ${flash_id} WHERE status = $1;`, ['sold']
    )
    return { soldAmounts: soldAmounts.rows, soldCount: soldCount.rows[0].count };
}

export default {
    getUnSoldCountOfFlash,
    getUnSoldCountInProgress,
    getUnSoldCountOfReserve,
    getSoldCountForUser,
    getUnSoldCountOfBuy,
    getUsdtTonAmounts,
    // getUnSoldCountOfBuyForBot,
    sellTicket,
    getWinningTickets,
    updateReservedTicketStatus,
    ticketReserve,
}
