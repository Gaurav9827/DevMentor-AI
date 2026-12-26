import app from "./app.js"
import { connectToDB, disconnectDB } from "./config/db.js"
import { env } from "./config/env.js"


try {
    await connectToDB()

    const server = app.listen(env.port, () => {
        console.info(`DevMentor API listening on http://localhost:${env.port}`);
    })
    server.on('error', (error) => {
        console.error('HTTP server failed:', error);
        process.exit(1);
    })

    let stopping = false

    const shutDown = () => {
        if (stopping) return
        stopping = true

        const timeout = setTimeout(() => {
            console.error('Graceful shutdown timed out');
            process.exit(1);
        }, 10000).unref()
        server.close(async () => {
            try {
                await disconnectDB();
                clearTimeout(timeout);
            } catch (error) {
                console.error('Database shutdown failed:', error);
                process.exitCode = 1;
            }
        })
    }

    


        process.on('SIGINT', shutDown);

        process.on('SIGTERM', shutDown);

    } catch (error) {
        console.error('Unable to start DevMentor API:', error);
        process.exitCode = 1;
    }