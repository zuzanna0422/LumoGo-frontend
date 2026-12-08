import { apiRequest } from './client';

type AuthResponseDto = {
  status: 'success' | 'error'; id: number; gender: string | null; message: string;
  email: string; firstName: string; lastName: string | null; interests: string | null; token?: string | null;
  refreshToken?: string | null;
};

export type SessionUser = {
  id: number; email: string; gender: string | null; firstName: string; lastName: string | null; interests: string[];
};
export type AuthResult = { user: SessionUser; token: string; refreshToken?: string };

function toSessionUser(dto: AuthResponseDto): SessionUser {
  return { id: dto.id, email: dto.email, gender: dto.gender ?? null, firstName: dto.firstName,
    lastName: dto.lastName || null, interests: dto.interests ? dto.interests.split(',').filter(Boolean) : [] };
}
function toAuthResult(dto: AuthResponseDto): AuthResult {
  if (!dto.token) throw new Error('Backend did not return a token');
  return { user: toSessionUser(dto), token: dto.token, refreshToken: dto.refreshToken ?? undefined };
}
export async function refreshSession(refreshToken: string): Promise<AuthResult> {
  return toAuthResult(await apiRequest<AuthResponseDto>('/api/auth/refresh', {
    method: 'POST', auth: false, body: { refreshToken },
  }));
}

export type RegisterInput = { firstName: string; lastName?: string; email: string; password: string; gender?: string };

export async function register(input: RegisterInput): Promise<AuthResult> {
  const email = input.email.trim();
  const response = await apiRequest<AuthResponseDto>('/api/auth/register', {
    method: 'POST', auth: false,
    body: { ...input, email, firstName: input.firstName.trim() },
  });

  return response.token ? toAuthResult(response) : login(email, input.password);
}
export async function login(email: string, password: string): Promise<AuthResult> {
  return toAuthResult(await apiRequest<AuthResponseDto>('/api/auth/login', {
    method: 'POST', auth: false, body: { email: email.trim(), password },
  }));
}
export async function googleLogin(idToken: string): Promise<AuthResult> {
  return toAuthResult(await apiRequest<AuthResponseDto>('/api/auth/google', {
    method: 'POST', auth: false, body: { idToken },
  }));
}
type GoogleRegistrationDto = {
  existing: boolean;
  email: string;
  firstName: string;
  auth: AuthResponseDto | null;
};
export type GoogleRegistrationPreparation =
  | { existing: true; auth: AuthResult }
  | { existing: false; profile: { email: string; firstName: string } };
export async function prepareGoogleRegistration(idToken: string): Promise<GoogleRegistrationPreparation> {
  const response = await apiRequest<GoogleRegistrationDto>('/api/auth/google/registration-check', {
    method: 'POST', auth: false, body: { idToken },
  });

  if (response.existing) {
    if (!response.auth) throw new Error('Backend did not return an existing Google account session');
    return { existing: true, auth: toAuthResult(response.auth) };
  }

  return { existing: false, profile: { email: response.email, firstName: response.firstName } };
}
export async function fetchProfile(): Promise<SessionUser> {
  return toSessionUser(await apiRequest<AuthResponseDto>('/api/auth/profile'));
}
export type ProfileUpdate = { firstName?: string; lastName?: string; gender?: string };
export async function updateProfile(update: ProfileUpdate): Promise<SessionUser> {
  return toSessionUser(await apiRequest<AuthResponseDto>('/api/auth/profile', { method: 'PUT', body: update }));
}
export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await apiRequest<null>('/api/auth/change-password', { method: 'POST', body: { currentPassword, newPassword } });
}
export async function deleteAccount(): Promise<void> {
  await apiRequest<null>('/api/auth/account', { method: 'DELETE' });
}
export async function forgotPassword(email: string): Promise<void> {
  await apiRequest('/api/auth/forgot-password', { method: 'POST', auth: false, body: { email: email.trim() } });
}
export async function resetPassword(token: string, newPassword: string): Promise<void> {
  await apiRequest('/api/auth/reset-password', { method: 'POST', auth: false, body: { token, newPassword } });
}
