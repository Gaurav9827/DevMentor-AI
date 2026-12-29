import {
    createUser,
    findUserByEmail,
    findUserByGoogleId,
    linkGoogleAccount,
} from "../dao/user.dao.js";

export async function findOrCreateGoogleUser(profile) {
    
    const googleUser = profile._json;

    if (!googleUser?.email || !googleUser.email_verified) {
        return null;
    }

    const googleId = profile.id;
    const existingGoogleUser = await findUserByGoogleId(googleId);
    if (existingGoogleUser) {
        return existingGoogleUser;
    }

    const email = googleUser.email.toLowerCase();
    const existingEmailUser = await findUserByEmail(email);
    if (existingEmailUser) {
        if (existingEmailUser.googleId) {
            return null;
        }
        return linkGoogleAccount(existingEmailUser._id, googleId);
    }

    return createUser({
        googleId,
        email,
        name: profile.displayName,
         roleSelected: false,
    });
}
