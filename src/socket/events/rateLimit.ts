import { Socket } from "socket.io";
const userRequests = new Map();

const rateLimit = (socket: Socket, userId: number) => {
    const RATE_LIMIT = 100; // max click
    const TIME_FRAME = 1000; // in milliseconds

    if (!userRequests.has(userId)) {
        userRequests.set(userId, { count: 0, lastRequestTime: Date.now() });
    }

    const currentTime = Date.now();
    const userData = userRequests.get(userId);

    if (currentTime - userData.lastRequestTime > TIME_FRAME) {
        userData.count = 0;
        userData.lastRequestTime = currentTime;
    }

    if (userData.count >= RATE_LIMIT) {
        socket.disconnect();
        return false;
    }

    userData.count++;
    return true;
};

const resetUserLimit = (userId: number) => {
    if (userRequests.has(userId)) {
        userRequests.delete(userId);
        console.log(`Rate limit for user ${userId} has been reset.`);
    }
};

const clearAllUserLimits = () => {
    userRequests.clear();
    console.log("All user rate limits have been cleared.");
};

export { rateLimit, resetUserLimit, clearAllUserLimits };
