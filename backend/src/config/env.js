import "dotenv/config";




const required = ["MONGO_URI", "ACCESS_TOKEN_SECRET", "REFRESH_TOKEN_SECRET", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_CALLBACK_URI", "RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET"]

for (const key of required) {
    if (!process.env[key]?.trim()) {
        throw new Error(`Missing a required environment variable ${key}`)
    }
}

const nodeEnv = process.env.NODE_ENV || 'development';
if (!['development', 'test', 'production'].includes(nodeEnv)) {
    throw new Error('NODE_ENV must be development, test, or production');
}
const port = Number(process.env.PORT || 5001);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be 1-65535');



export const env = Object.freeze({
    nodeEnv,
    port,
    mongoUri: process.env.MONGO_URI,
    accessTokenSecret: process.env.ACCESS_TOKEN_SECRET,
    refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET,
    google: Object.freeze({
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackUri: process.env.GOOGLE_CALLBACK_URI,
    }),
    razorpay: Object.freeze({
        apiKeyId: process.env.RAZORPAY_KEY_ID,
        secretKey: process.env.RAZORPAY_KEY_SECRET

    })
})