import  userModel  from "../model/user.model.js"


export async function createUser(input) {
    return await userModel.create(input)
}


export async function findUserByEmail(email) {
    return await userModel.findOne({ email }).select('+password').exec()
}


export async function findUserById(id) {
    return userModel.findById(id).exec();
}

export async function findUserByGoogleId(googleId) {
    return await userModel.findOne({ googleId }).exec();
}

export async function linkGoogleAccount(id, googleId) {
    return await userModel.findOneAndUpdate(
        { _id: id, googleId: { $exists: false } },
        { googleId },
        { returnDocument: 'after' }
    ).exec();
}

export async function findUserByIdWithRefreshToken(id) {
    return await userModel.findById(id).select('+refreshToken').exec()

}

export async function updateRefreshToken(id, token, expectedToken) {

    const filter = { _id: id }

    if (expectedToken !== undefined) {
        filter.refreshToken = expectedToken
    }

    return await userModel.findOneAndUpdate(filter, { refreshToken: token }, { new: true }).exec()

}


export async function clearRefreshToken(id, token) {
    return await userModel.findOneAndUpdate(
        { _id: id, refreshToken: token }, { refreshToken: null }, { new: true },
    ).exec();

}


export async function chooseRole(id, role) {
    return await userModel.findOneAndUpdate(
        { _id: id, roleSelected: false },
        { role, roleSelected: true },
        { returnDocument: 'after' }
    );
}