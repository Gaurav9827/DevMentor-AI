import jwt from "jsonwebtoken"
import { env } from "../config/env.js"
import { AppError } from "./AppError.js"

export const issuesToken = (user) => {

    const payload = { id: String(user.id), email: user.email, role: user.role }
    return {
        accessToken: jwt.sign(payload, env.accessTokenSecret, {
            algorithm: 'HS256', expiresIn: '15m'
        }),

        refreshToken: jwt.sign(payload, env.refreshTokenSecret, {
            algorithm: 'HS256', expiresIn: '7d'
        })
    }
}


export const verifyToken = (token, secret) => {

    let payload;
    try {
        payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
    } catch {
        throw new AppError(401, 'Invalid or expired token');
    }


    if (typeof payload !== 'object' || !/^[a-f\d]{24}$/i.test(payload.id)
        || typeof payload.email !== 'string') {

        throw new AppError(401, "Invalid or expires token")
    }
    return payload
}



export function verifyAccessToken(token) {
    return verifyToken(token, env.accessTokenSecret);
}


export function verifyRefreshToken(token) {
    return verifyToken(token, env.refreshTokenSecret);
}