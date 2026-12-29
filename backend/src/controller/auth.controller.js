
import bcrypt from "bcryptjs"
import { issuesToken, verifyRefreshToken } from "../utils/jwt.js"
import { chooseRole, clearRefreshToken, createUser, findUserByEmail, findUserById, findUserByIdWithRefreshToken, updateRefreshToken } from "../dao/user.dao.js"
import { sendSuccess } from "../utils/apiResponse.js"
import { env } from "../config/env.js"
import { AppError } from "../utils/AppError.js"

const cookieName = 'refreshToken'

const cookieOptions = Object.freeze({
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: 'strict',
    path: '/api/v1/auth',
})

const maxAge = 7 * 24 * 60 * 60 * 1000
const dummyhash = bcrypt.hashSync("DevMentor-Timing-equalisation", 10)


const publicUser = (user) => {

    return {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        roleSelected: user.roleSelected,
        createdAt: user.createdAt
    }
}

const setRefreshToken = (res, token) => {
    res.cookie(cookieName, token, { ...cookieOptions, maxAge })

}


export const establishSessions = async (user, res) => {

    const token = issuesToken({ id: String(user._id), email: user.email,role:user.role })

    const updated = await updateRefreshToken(String(user._id), token.refreshToken)
    if (!updated) throw new AppError(401, 'Authentication required');
    setRefreshToken(res, token.refreshToken)
    return { user: publicUser(updated), accessToken: token.accessToken }

}

export const register = async (req, res) => {
    const { name, email, password, role } = req.body;
    const safeRole = role === 'mentor' ? 'mentor' : 'student';

    const user = await createUser({ name, email, password, role: safeRole });

    return sendSuccess(res, 201, 'Account created', await establishSessions(user, res));
};



export const login = async (req, res) => {

    const user = await findUserByEmail(req.body.email)

    const matches = user ? await user.comparePassword(req.body.password)
        : await bcrypt.compare(req.body.password, dummyhash);



    if (!user || !matches) {
        throw new AppError(401, "Invalid credentials")

    }

    sendSuccess(res, 200, "Login sucessFully", await establishSessions(user, res))
}




export async function refresh(req, res) {

    const token = req.cookies[cookieName];

    if (!token) throw new AppError(401, 'Session expired. Please sign in again.');

    const payload = verifyRefreshToken(token);

    const user = await findUserByIdWithRefreshToken(payload.id);

    if (!user || user.refreshToken !== token) {
        throw new AppError(401, 'Session expired. Please sign in again.');
    }

    const tokens = issuesToken({ id: String(user._id), email: user.email, role: user.role });

    const updated = await updateRefreshToken(String(user._id), tokens.refreshToken, token);

    if (!updated) throw new AppError(401, 'Session expired. Please sign in again.');

    setRefreshToken(res, tokens.refreshToken);

    sendSuccess(res, 200, 'Session refreshed', {
        user: publicUser(updated), accessToken: tokens.accessToken,
    });
}





export async function logout(req, res) {
    res.clearCookie(cookieName, cookieOptions);
    const token = req.cookies[cookieName];
    if (token) {
        const payload = verifyRefreshToken(token);
        await clearRefreshToken(payload.id, token);
    }
    sendSuccess(res, 200, 'Logged out', {});
}

export async function me(req, res) {
    const user = await findUserById(req.user.id);
    if (!user) throw new AppError(401, 'Authentication required');
    sendSuccess(res, 200, 'Profile retrieved', { user: publicUser(user) });
}

export async function googleCallback(req, res) {
    sendSuccess(res, 200, 'Google login successful', await establishSessions(req.user, res));
}



export const selectRole = async (req, res) => {
    const { role } = req.body || {};
    if (!['student', 'mentor'].includes(role)) {
        throw new AppError(400, 'Role must be student or mentor');
    }

    const user = await chooseRole(req.user.id, role);
    if (!user) throw new AppError(409, 'Role is already selected');

    return sendSuccess(res, 200, 'Role selected', await establishSessions(user, res));
};