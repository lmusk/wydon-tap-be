import dotenv from 'dotenv'
import { mnemonicToSeed } from 'bip39'
import { Address, beginCell, external, internal, storeMessage, toNano, TonClient, WalletContractV4 } from '@ton/ton'
import nacl from 'tweetnacl'
import { sha256 } from 'js-sha256'
dotenv.config()

const usdtTokenContractAddress = process.env.USDT_CONTRACT || ''

const client = new TonClient({
    endpoint: 'https://toncenter.com/api/v2/jsonRPC',
    apiKey: process.env.TONCENTER_API_KEY
})

export const SendUSDT = async (toAddress: string, amount: number) => {
    try {
        const mnemonic = process.env.ADMIN_MNEMONIC
        const seed = await mnemonicToSeed(mnemonic || '')
        const hashedSeed = sha256.array(seed)

        const keyPair = nacl.sign.keyPair.fromSeed(new Uint8Array(hashedSeed.slice(0, 32)))

        const secretKey = Buffer.from(keyPair.secretKey)
        const publicKey = Buffer.from(keyPair.publicKey)

        const workchain = 0
        const wallet = WalletContractV4.create({ workchain, publicKey })
        const address = wallet.address.toString({ urlSafe: true, bounceable: false, testOnly: false })
        const contract = client.open(wallet)

        const seqno = await contract.getSeqno()

        const { init } = contract
        const contractDeployed = await client.isContractDeployed(Address.parse(address))
        let neededInit: null | typeof init = null

        if (init && !contractDeployed) {
            neededInit = init
        }

        const jettonWalletAddress = await getUserJettonWalletAddress(address, usdtTokenContractAddress)

        const messageBody = beginCell()
            .storeUint(0x0f8a7ea5, 32)
            .storeUint(0, 64)
            .storeCoins(amount * 10 ** 9)
            .storeAddress(Address.parse(toAddress))
            .storeAddress(Address.parse(toAddress))
            .storeBit(0)
            .storeCoins(0)
            .storeBit(0)
            .endCell()

        const internalMessage = internal({
            to: jettonWalletAddress,
            value: toNano(`${amount}`),
            bounce: true,
            body: messageBody
        })

        const body = wallet.createTransfer({
            seqno,
            secretKey,
            messages: [internalMessage]
        })

        const externalMessage = external({
            to: address,
            init: neededInit,
            body
        })

        const externalMessageCell = beginCell().store(storeMessage(externalMessage)).endCell()

        const signedTransaction = externalMessageCell.toBoc()
        const hash = externalMessageCell.hash().toString('hex')

        await client.sendFile(signedTransaction)
        console.log(`Sent 1 nanoTONs to 0QD5UUpPBopK-LayGy1N8U2JpqbYaSGGfcSDFhvt8qpY-1A2`)
    } catch (error: any) {
        console.log(error.message)
    }
}

const getUserJettonWalletAddress = async (userAddress: string, jettonMasterAddress: string) => {
    const userAddressCell = beginCell().storeAddress(Address.parse(userAddress)).endCell()

    const response = await client.runMethod(Address.parse(jettonMasterAddress), 'get_wallet_address', [
        { type: 'slice', cell: userAddressCell }
    ])

    return response.stack.readAddress()
}

SendUSDT('', 0)
