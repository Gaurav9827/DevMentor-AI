import Razorpay from "razorpay"
import { env } from "./env.js"


let client

export const razorpay = () => (client ??= new Razorpay({
    key_id: env.razorpay.apiKeyId,
    key_secret: env.razorpay.secretKey
}))