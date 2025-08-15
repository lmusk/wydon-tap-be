import TicketHelper from '../helpers/TicketHelper.js'
import TrxHistoryHelper from '../helpers/TrxHistoryHelper.js'

const flashId = 'flash_241225_132530'
const userTgid = 6506877956
const count = 250
const tx = 'dee5abdf2908309466e8d6ceb47bb5ecdc6894f179d76c5a5670536c60424bff'
const type = 'usdt'
const amount = 50

const giveTicket = async () => {
    const trxHelper = new TrxHistoryHelper()

    const { unsoldTickets } = await TicketHelper.getUnSoldCountOfBuy(flashId, String(userTgid), count)
    const timestamp = new Date().valueOf()
    for (const item of unsoldTickets) {
        await TicketHelper.sellTicket(flashId, item.ticket_id, userTgid)
        await trxHelper.saveTicketHistory(flashId, item.ticket_id, userTgid, tx, type, amount, timestamp)
    }
}

giveTicket()
