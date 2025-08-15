import { user_gameinfos } from "@prisma/client";
import DatabaseHelper from "./DatabaseHelper";

class GameHelper extends DatabaseHelper {
    userTgId: number

    constructor(userTgId: number) {
        super()
        this.userTgId = userTgId
    }

    async get(): Promise<user_gameinfos> {
        const cachedUser = await this.redisClient.get(`game:${this.userTgId}`)
        if (cachedUser) {
            return JSON.parse(cachedUser) as user_gameinfos
        }

        let data = await this.prismaClient.user_gameinfos.findUnique({
            where: {
                tgId: this.userTgId
            }
        })

        if (!data) {
            data = await this.register();
        }
        await this.cacheUserData(data)
        return data
    }

    async cacheUserData(data: user_gameinfos) {
        return this.redisClient.set(
            `game:${this.userTgId}`,
            JSON.stringify(data, (key, value) => (typeof value === 'bigint' ? value.toString() : value))
        )
    }

    async register() {
        const user = {
            tgId: this.userTgId,
        }
        return this.prismaClient.user_gameinfos.create({
            data: user
        })
    }

    async updateLevel(nextLevel: number, gameType: string) {
        await this.set({ [gameType]: nextLevel });
    }

    async set(data: Partial<user_gameinfos>): Promise<user_gameinfos> {
        const user = await this.get()
        const updatedUser = {
            ...user,
            ...data,
            updated: true,
            tgId: BigInt(this.userTgId)
        } as user_gameinfos

        await this.cacheUserData(updatedUser)

        return updatedUser
    }
}

export default GameHelper;