import { Address, fromNano } from '@ton/core'
import axios from 'axios'

const ADMIN_TON_ADDRESS = process.env.ADMIN_TON_ADDRESS
const TON_API_URL = process.env.TON_API_URL
const TON_API_KEY = process.env.TON_API_KEY

const defaultTx = '0000000000000000000000000000000000000000000000000000000000000000'

export async function getTransactionAmount(wallet: string, transactionHash: string, type: string) {
    console.log(wallet, transactionHash, type, 'new transaction')

    await new Promise((resolve) => setTimeout(resolve, 5000))

    let count = 0
    const trxChecker = async () => {
        if (count >= 15) {
            return { status: false, amount: 0 }
        }
        try {
            if (type === 'usdt') {
                const url = `${TON_API_URL}/v2/blockchain/transactions/${transactionHash}`

                const response = await axios.get(url, {
                    headers: {
                        accept: 'application/json',
                        Authorization: `Bearer ${TON_API_KEY}`
                    }
                })
                const data = response.data

                if (data?.in_msg && data?.in_msg?.decoded_body) {
                    const rawUserAddress = Address.parse(wallet)
                    const sourceAddress = Address.parseRaw(data?.in_msg.source.address)
                    const destinationAddress = Address.parseRaw(data?.in_msg.decoded_body.destination)

                    if (String(sourceAddress) === String(rawUserAddress) && String(destinationAddress) === ADMIN_TON_ADDRESS) {
                        const action = data?.in_msg.decoded_body
                        const usdtAmount = action.amount / 10 ** 6

                        if (data?.out_msgs[0].hash === defaultTx) {
                            await new Promise((resolve) => setTimeout(resolve, 3000))
                            count++
                            console.log({
                                wallet, transactionHash, type
                            }, 'wallet, transactionHash, type', count, ' times checking for this transaction')
                            return await trxChecker()
                        } else {
                            console.log('USDT Amount ===================>', usdtAmount)
                            return { amount: Number(usdtAmount), hash: data?.out_msgs[0].hash, status: true }
                        }
                    } else {
                        console.log('wrong transaction')
                        return { status: false, amount: 0 }
                    }

                } else {
                    await new Promise((resolve) => setTimeout(resolve, 3000))
                    count++
                    console.log({
                        wallet, transactionHash, type
                    }, 'wallet, transactionHash, type', count, ' times checking for this transaction')
                    return await trxChecker()
                }

            } else if (type === 'ton') {
                const url = `${TON_API_URL}/v2/blockchain/transactions/${transactionHash}`
                console.log("transactionHash:", transactionHash);

                const response = await axios.get(url, {
                    headers: {
                        accept: 'application/json',
                        Authorization: `Bearer ${TON_API_KEY}`
                    }
                })
                const data = response.data
                if (data?.out_msgs[0]) {

                    const rawUserAddress = Address.parse(wallet)
                    const sourceAddress = Address.parseRaw(data?.out_msgs[0].source.address)
                    const destinationAddress = Address.parseRaw(data?.out_msgs[0].destination.address)

                    if (String(sourceAddress) === String(rawUserAddress) && String(destinationAddress) === ADMIN_TON_ADDRESS) {
                        const action = data?.out_msgs[0]
                        const tonAmount = fromNano(action.value)

                        if (data?.out_msgs[0].hash === defaultTx) {
                            await new Promise((resolve) => setTimeout(resolve, 3000))
                            count++
                            console.log({
                                wallet, transactionHash, type
                            }, 'wallet, transactionHash, type', count, ' times checking for this transaction')
                            return await trxChecker()
                        } else {
                            console.log('TON Amount ===================>', tonAmount)
                            return { amount: Number(tonAmount), hash: data?.out_msgs[0].hash, status: true }
                        }
                    } else {
                        console.log('wrong transaction')
                        return { status: false, amount: 0 }
                    }

                } else {
                    await new Promise((resolve) => setTimeout(resolve, 3000))
                    count++
                    console.log({
                        wallet, transactionHash, type
                    }, 'wallet, transactionHash, type', count, ' times checking for this transaction')
                    return await trxChecker()
                }

            } else {
                console.log('wrong type')
                return { status: false, amount: 0 }
            }
        } catch (error: any) {
            console.error('Error fetching transaction amount:', error?.response?.status)
            if (error?.response?.status === 400) {
                console.error('this is wrong trx hash')
                return { status: false, amount: 0 }
            }
            if (error?.response?.status !== 404) {
                console.error(error)
            }
            count++
            await new Promise((resolve) => setTimeout(resolve, 2000))

            console.log('')
            console.log({
                wallet, transactionHash, type
            }, 'wallet, transactionHash, type', count, ' times checking for this transaction')
            console.log('')

            return await trxChecker()
        }
    }

    return await trxChecker()
}

// getTransactionAmount(
//     'UQDOnnRODJVIZDcQvL25LMwUk9NlcV1ee2Unf_a7tSEmj_ir',
//     '50043f1f137bfa92896ca345837c977ecff6c5df688e84d148d53358a3c3adba',
//     'ton'
// )

// getTransactionAmount(
//     'UQDOnnRODJVIZDcQvL25LMwUk9NlcV1ee2Unf_a7tSEmj_ir',
//     '530ed25bcd9a7b411ac6ab55bf9792cf2d0df40f28050ac57c33f02628241c22',
//     'ton'
// )
