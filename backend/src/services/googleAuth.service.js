import {
    createUser,
    findUserByEmail,
    findUserByGoogleId,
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
    if (await findUserByEmail(email)) {
        return null;
    }

    return createUser({
        googleId,
        email,
        name: profile.displayName,
    });
}
