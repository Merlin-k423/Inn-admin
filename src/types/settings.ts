export interface SystemConfig {
  siteName: string
  siteTitle: string
  logoUrl: string
  faviconUrl: string
  description: string
}

export interface UserProfile {
  username: string
  nickname: string
  email: string
  phone: string
  avatar: string
}

export interface ChangePasswordForm {
  oldPassword: string
  newPassword: string
  confirmPassword: string
}
