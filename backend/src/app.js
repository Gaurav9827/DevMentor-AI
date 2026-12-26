import express from "express"
import cookieParser from "cookie-parser"
import { env } from "./config/env.js"
import { notFound } from "./middleware/notFound.middleware.js"
import { errorHandler } from "./middleware/error.middleware.js"
import morgan from "morgan"
import routes from "./routes/index.routes.js"
import passport from "./config/passport.js"

const app = express()

app.use(express.json())
app.use(cookieParser())
app.use(passport.initialize())
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev', {
  skip: () => env.nodeEnv === 'test',
}));

app.use('/api/v1',routes)
app.use(notFound)
app.use(errorHandler)


export default  app