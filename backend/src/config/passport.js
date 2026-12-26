import passport from "passport";
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';

import { env } from "./env.js";
import { findOrCreateGoogleUser } from "../services/googleAuth.service.js";


passport.use(new GoogleStrategy({
    clientID: env.google.clientId,
    clientSecret: env.google.clientSecret,
    callbackURL: env.google.callbackUri,
},
    async (_accessToken, _refreshToken, profile, done) => {
        try {
            const user = await findOrCreateGoogleUser(profile);
            if (!user) return done(null, false);
            done(null, user);
        } catch (error) {
            done(error);
        }
    }
))

export default passport;