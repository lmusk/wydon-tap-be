import { createHmac } from 'node:crypto'
import crypto from 'crypto'
import CryptoJS from 'crypto-js'
import forge from 'node-forge';

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

export const getUnixTime = () => {
    return parseInt(String(new Date().getTime() / 1000))
}

export const getCleanJsonArray = () => {
    return JSON.stringify([])
}

export const getCleanJsonObject = () => {
    return JSON.stringify({})
}

export const encodeString = (str: string) => {
    return encodeURIComponent(str)
}

export const randomString = (i: number) => {
    let rnd = ''
    while (rnd.length < i) rnd += Math.random().toString(36).substring(2)
    return rnd.substring(0, i)
}

export const splitLaunchParams = (launchParams: string) => {
    const ar = launchParams.split('&')
    const aaa: Record<string, string> = {}

    ar.forEach((a) => {
        const [key, value] = a.split('=')
        aaa[key] = value
    })

    return aaa
}

export function checkHash(sp: string, token: string, options: { expiresIn?: number } = {}) {
    const searchParams = typeof sp === 'string' ? new URLSearchParams(sp) : sp
    
    let authDate = new Date(0)
    let hash = ''
    const pairs: string[] = []
    
    searchParams.forEach((value, key) => {
        if (key === 'hash') {
            hash = value
            return
        }

        if (key === 'auth_date') {
            const authDateNum = parseInt(value, 10)

            if (Number.isNaN(authDateNum)) {
                throw new TypeError('"auth_date" should present integer')
            }
            authDate = new Date(authDateNum * 1000)
        }

        pairs.push(`${key}=${value}`)
    })

    if (hash.length === 0) {
        throw new Error('"hash" is empty or not found')
    }

    if (authDate.getTime() === 0) {
        throw new Error('"auth_date" is empty or not found')
    }

    const { expiresIn = 86400 } = options

    if (expiresIn > 0) {
        if (authDate.getTime() + expiresIn * 1000 < new Date().getTime()) {
            throw new Error('Init data expired')
        }
    }

    pairs.sort()

    const computedHash = createHmac('sha256', createHmac('sha256', 'WebAppData').update(token).digest())
        .update(pairs.join('\n'))
        .digest()
        .toString('hex')

    return computedHash === hash
}

export const calculateItemsSubtotal = (items: Record<string, any>[]) => {
    const prices = items.map((item) => item['itemPrice'] * item['count'])
    return Number(prices.reduce((a, b) => a + b, 0).toFixed(2))
}

export const getExtension = (str: string) => {
    const result = /\.[^\.]*$/.exec(str)
    return result?.[0] ?? null
}

export function formatNumberWithSpaces(value: number) {
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

export const generateFilename = (filename: string) => {
    const data = 'file_' + Date.now() + '_' + filename + '_' + randomString(10)
    const hash = crypto.createHash('sha256')
    hash.update(data)
    const hashedData = hash.digest('hex')

    const extension = getExtension(filename)
    const fullName = hashedData + extension

    return { name: hashedData, extension, fullName }
}

export function unixTimestampToDateTime(unixTimestamp: number) {
    const date = new Date(unixTimestamp * 1000)

    const year = date.getFullYear()
    const month = ('0' + (date.getMonth() + 1)).slice(-2)
    const day = ('0' + date.getDate()).slice(-2)
    const hours = ('0' + date.getHours()).slice(-2)
    const minutes = ('0' + date.getMinutes()).slice(-2)
    const seconds = ('0' + date.getSeconds()).slice(-2)

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

export const getStartOfDay = () => {
    const now = new Date()
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0)

    return date.getTime() / 1000
}

export function generateRandomNumber(min: number, max: number) {
    return Math.floor(Math.random() * (max - min + 1)) + min
}

export function isKeyOf<T extends object>(obj: T, key: PropertyKey): key is keyof T {
    return key in obj
}

export function formatTimestamp(timestamp: number) {
    const date = new Date(timestamp)

    const day = String(date.getDate()).padStart(2, '0')
    const month = monthNames[date.getMonth()]
    const year = date.getFullYear()
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')

    return `${day} ${month} ${year} at ${hours}:${minutes} CET`
}

export function getRemainingTime(startDate: number, endDate: number) {
    const timeDifference = endDate - startDate;

    const minutes = Math.floor((timeDifference / (60)) % 60);
    const hours = Math.floor((timeDifference / (60 * 60)) % 24);
    const days = Math.floor(timeDifference / (60 * 60 * 24));

    let result = "";

    if (days > 0) {
        result += days + " days ";
    }

    if (hours > 0) {
        result += hours + " hours ";
    }

    if (minutes > 0) {
        result += minutes + " min";
    }

    if (timeDifference < 0) {
        return "Expired";
    }

    return result.trim();
}

export function formatTimeFromSeconds(seconds: number) {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)

    if (hours > 0) {
        return `${hours} hours and ${minutes} mins`
    } else {
        return `${minutes} mins`
    }
}

export function verifySignature(signatureBase64: string, pubKey: string, message: string) {
    const decodedPublicKey = forge.pki.publicKeyFromAsn1(forge.asn1.fromDer(forge.util.createBuffer(forge.util.decode64(pubKey))));
    const decodedSignature = forge.util.decode64(signatureBase64);
    const md = forge.md.sha256.create();
    md.update(message, 'utf8');
    const isValid = decodedPublicKey.verify(md.digest().bytes(), decodedSignature);
    return isValid;
}

export function decryptData(encryptedData: string, secretKey: string) {
    const bytes = CryptoJS.AES.decrypt(encryptedData, secretKey);
    const plainText = bytes.toString(CryptoJS.enc.Utf8);
    return plainText;
}