export const responseObject = (payload: any, status = true): { status: string; payload: any } => {
    return {
        status: status ? 'ok' : 'error',
        payload: payload
    }
}
