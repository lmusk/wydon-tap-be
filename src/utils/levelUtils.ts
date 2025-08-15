export const getLevelById = (id: number) => {
    return id
}

const GOLD_LEVELS = [
    { min: 0, max: 150e3, level: 1 },
    { min: 150e3, max: 300e3, level: 2 },
    { min: 300e3, max: 450e3, level: 3 },
    { min: 450e3, max: 600e3, level: 4 },
    { min: 600e3, max: 750e3, level: 5 },
    { min: 750e3, max: 900e3, level: 6 },
    { min: 900e3, max: 1050e3, level: 7 },
    { min: 1050e3, max: 1200e3, level: 8 },
    { min: 1200e3, max: 1350e3, level: 9 },
    { min: 1350e3, max: 1500e3, level: 10 },
    { min: 1500e3, max: 1650e3, level: 11 },
    { min: 1650e3, max: 1800e3, level: 12 },
    { min: 1800e3, max: 1950e3, level: 13 },
    { min: 1950e3, max: 2100e3, level: 14 },
    { min: 2100e3, max: 2250e3, level: 15 },
    { min: 2250e3, max: 2400e3, level: 16 },
    { min: 2400e3, max: 2550e3, level: 17 },
    { min: 2550e3, max: 2700e3, level: 18 },
    { min: 2700e3, max: 2850e3, level: 19 },
    { min: 2850e3, max: 3000e3, level: 20 },
    // from 21 to 30 increment of 250000
    { min: 3000e3, max: 3250e3, level: 21 },
    { min: 3250e3, max: 3500e3, level: 22 },
    { min: 3500e3, max: 3750e3, level: 23 },
    { min: 3750e3, max: 4000e3, level: 24 },
    { min: 4000e3, max: 4250e3, level: 25 },
    { min: 4250e3, max: 4500e3, level: 26 },
    { min: 4500e3, max: 4750e3, level: 27 },
    { min: 4750e3, max: 5000e3, level: 28 },
    { min: 5000e3, max: 5250e3, level: 29 },
    { min: 5250e3, max: 5500e3, level: 30 },
    // from 31 to 50 exponentially increment after each level.
    // At the end of the line there is the total increment of the level
    { min: 5_500_000, max: 6_000_000, level: 31 }, // 500_000
    { min: 6_000_000, max: 7_000_000, level: 32 }, // 1_000_000
    { min: 7_000_000, max: 9_000_000, level: 33 }, // 2_000_000
    { min: 9_000_000, max: 13_000_000, level: 34 }, // 4_000_000
    { min: 13_000_000, max: 21_000_000, level: 35 }, // 8_000_000
    { min: 21_000_000, max: 37_000_000, level: 36 }, // 16_000_000
    { min: 37_000_000, max: 69_000_000, level: 37 }, // 32_000_000
    { min: 69_000_000, max: 133_000_000, level: 38 }, // 64_000_000
    { min: 133_000_000, max: 261_000_000, level: 39 }, // 128_000_000
    { min: 261_000_000, max: 517_000_000, level: 40 }, // 256_000_000
    { min: 517_000_000, max: 1_029_000_000, level: 41 }, // 512_000_000
    { min: 1_029_000_000, max: 2_053_000_000, level: 42 }, // 1024_000_000
    { min: 2_053_000_000, max: 4_101_000_000, level: 43 }, // 2048_000_000
    { min: 4_101_000_000, max: 8_197_000_000, level: 44 }, // 4096_000_000
    { min: 8_197_000_000, max: 16_389_000_000, level: 45 }, // 8192_000_000
    { min: 16_389_000_000, max: 32_773_000_000, level: 46 }, // 16384_000_000
    { min: 32_773_000_000, max: 65_541_000_000, level: 47 }, // 32768_000_000
    { min: 65_541_000_000, max: 131_077_000_000, level: 48 }, // 65536_000_000
    { min: 131_077_000_000, max: 262_149_000_000, level: 49 }, // 131072_000_000
    { min: 262_149_000_000, max: 524_293_000_000, level: 50 } // 262144_000_000
]

export const LEVEL_TO_MIN_REQUIRED = {
    1: 0,
    2: 150e3,
    3: 300e3,
    4: 450e3,
    5: 600e3,
    6: 750e3,
    7: 900e3,
    8: 1050e3,
    9: 1200e3,
    10: 1350e3,
    11: 1500e3,
    12: 1650e3,
    13: 1800e3,
    14: 1950e3,
    15: 2100e3,
    16: 2250e3,
    17: 2400e3,
    18: 2550e3,
    19: 2700e3,
    20: 2850e3,
    21: 3000e3,
    22: 3250e3,
    23: 3500e3,
    24: 3750e3,
    25: 4000e3,
    26: 4250e3,
    27: 4500e3,
    28: 4750e3,
    29: 5000e3,
    30: 5250e3,
    31: 5_500_000,
    32: 6_000_000,
    33: 7_000_000,
    34: 9_000_000,
    35: 13_000_000,
    36: 21_000_000,
    37: 37_000_000,
    38: 69_000_000,
    39: 133_000_000,
    40: 261_000_000,
    41: 517_000_000,
    42: 1_029_000_000,
    43: 2_053_000_000,
    44: 4_101_000_000,
    45: 8_197_000_000,
    46: 16_389_000_000,
    47: 32_773_000_000,
    48: 65_541_000_000,
    49: 131_077_000_000,
    50: 262_149_000_000
}

export const LEVEL_TO_WPTS = {
    1: 0,
    2: 1500,
    3: 3000,
    4: 4500,
    5: 6000,
    6: 7500,
    7: 9000,
    8: 10500,
    9: 12000,
    10: 13500,
    11: 15000,
    12: 16500,
    13: 18000,
    14: 19500,
    15: 21000,
    16: 22500,
    17: 24000,
    18: 25500,
    19: 27000,
    20: 28500,
    21: 30000,
    22: 31500,
    23: 33000,
    24: 34500,
    25: 36000,
    26: 37500,
    27: 39000,
    28: 40500,
    29: 42000,
    30: 43500,
    31: 45000,
    32: 46500,
    33: 48000,
    34: 49500,
    35: 51000,
    36: 52500,
    37: 54000,
    38: 55500,
    39: 57000,
    40: 58500,
    41: 60000,
    42: 61500,
    43: 63000,
    44: 64500,
    45: 66000,
    46: 67500,
    47: 69000,
    48: 70500,
    49: 72000,
    50: 73500
}

const GOLD_PER_LEVEL = 150_000
const MAX_DISCOUNT = 95

export function computeScore(
    gold: number,
    currentLevel: number,
    currentDiscount: number,
    currentFreeTicket: number
): { level: number; discount: number; freeticket: number } {
    const level = Math.ceil(gold / GOLD_PER_LEVEL)
    if (level > currentLevel) {
        let discount = currentDiscount
        let freeticket = currentFreeTicket
        // console.log(currentDiscount + 5 * (level - currentLevel));
        if (currentDiscount + 5 * (level - currentLevel) > MAX_DISCOUNT) {
            const increaseFreeTicket = Math.floor((currentDiscount + 5 * (level - currentLevel)) / 100);
            discount = currentDiscount + 5 * (level - currentLevel) - 100 * increaseFreeTicket;
            freeticket = Number(freeticket) + Number(increaseFreeTicket)
        } else {
            discount += 5 * (level - currentLevel)
        }
        return { level, discount, freeticket }
    } else {
        return { level: currentLevel, discount: currentDiscount, freeticket: currentFreeTicket }
    }
}

export const getAwardOnUpLevel = (newLevel: number, oldLevel: number) => {
    let award = 0
    for (let i = oldLevel + 1; i <= newLevel; i++) {
        award += LEVEL_TO_WPTS[i as keyof typeof LEVEL_TO_WPTS]
    }

    return award
}
