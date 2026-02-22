export interface OtpVerification {
  id: string;
  email: string;
  otp_code: string;
  purpose: string;
  is_used: boolean;
  expires_at: Date;
  created_at: Date;
}

export type OtpPurpose = 'hr_registration';
