export const BOOSTS = {
    multiclick: {
        id: 'multiclick',
        name: 'Multitap',
        emoji: 'finger_1',
        currency: 'gold',
        effect: {
            field: 'goldPerClick',
            addCount: 1
        },
        levels: [
            { cost: 1000 },
            { cost: 3000 },
            { cost: 6000 },
            { cost: 10000 },
            { cost: 20000 },
            { cost: 35000 },
            { cost: 50000 },
            { cost: 70000 },
            { cost: 100000 },
            { cost: 150000 }
        ]
    },

    energy: {
        id: 'energy',
        name: 'Energy limit',
        emoji: 'lightning',
        currency: 'gold',
        effect: {
            field: 'dailyEnergy',
            addCount: 20000
        },
        levels: [
            { cost: 1000 },
            { cost: 3000 },
            { cost: 6000 },
            { cost: 10000 },
            { cost: 20000 },
            { cost: 35000 },
            { cost: 50000 },
            { cost: 70000 },
            { cost: 100000 },
            { cost: 150000 }
        ]
    },

    recharging: {
        id: 'recharging',
        name: 'Recharging speed',
        emoji: 'watch',
        currency: 'gold',
        effect: {
            field: 'rechargingEnergyPerSecond',
            addCount: 3
        },
        levels: [
            { cost: 1000 },
            { cost: 3000 },
            { cost: 6000 },
            { cost: 10000 },
            { cost: 20000 },
            { cost: 35000 },
            { cost: 50000 },
            { cost: 70000 },
            { cost: 100000 },
            { cost: 150000 }
        ]
    },

    tapbot: {
        id: 'tapbot',
        name: 'Tap Bot',
        emoji: 'robot',
        currency: 'gold',
        levels: []
    }
} as const
