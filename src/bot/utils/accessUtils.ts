const payoutAdmins = process.env.PAYOUTS_ADMIN_IDS || '[]'
const tasksAdmins = process.env.TASKS_ADMIN_IDS || '[]'

export const isPayoutAdmin = (userId: string) => {
    const admins = JSON.parse(payoutAdmins)
    return admins.includes(userId)
}

export const isTasksAdmin = (userId: string) => {
    const admins = JSON.parse(tasksAdmins)
    return admins.includes(userId)
}
