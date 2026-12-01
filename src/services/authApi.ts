export { changePassword, deleteAccount, googleLogin, login, prepareGoogleRegistration, register, updateProfile } from '../api/auth';
export type { AuthResult, ProfileUpdate, RegisterInput, SessionUser } from '../api/auth';

import { changePassword, deleteAccount, googleLogin, login, prepareGoogleRegistration, register, updateProfile } from '../api/auth';

export const authApi = { changePassword, deleteAccount, googleLogin, login, prepareGoogleRegistration, register, updateProfile };
