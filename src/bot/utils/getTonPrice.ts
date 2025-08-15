import axios from 'axios'
import cron from 'node-cron';
import SystemHelper from '../../helpers/SystemHelper'

const GetTonPrice = async () => {
    const systemHelper = new SystemHelper();
    const apiUrl = String(process.env.COINMARKETCAP_TON_API_URL)
    const params = {
        symbol: 'USDT',
        convert: 'TON'
    }

    const headers = {
        'X-CMC_PRO_API_KEY': process.env.COINMARKETCAP_TON_API_KEY
    }

    try {
        const response = await axios.get(apiUrl, { params, headers })
        const tonPrice = Number(response.data.data.USDT.quote.TON.price)
        await systemHelper.setTonPrice(tonPrice);
    } catch (error: any) {
        console.error('Error fetching TON price:', error.response)
    }
}

export const job = () => {
    cron.schedule('*/5 * * * *', async () => {
        GetTonPrice()
    })
    GetTonPrice()
}
