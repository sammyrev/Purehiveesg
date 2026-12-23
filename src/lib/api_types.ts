export type AuthUser = {
  user_id: string;
  full_name: string;
  email: string;
  role: "admin" | "supervisor" | "operator";
  company_id: string | null;
  email_verified: boolean;
  authenticator_enabled: boolean;
  onboarding_step: "authenticator" | "company" | "workspace" | "invites" | "complete";
  /** Every workspace this person belongs to, with their role in each. Present on the session user. */
  workspaces?: WorkspaceSummary[];
};

export type WorkspaceSummary = {
  workspace_id: string;
  workspace_name: string;
  workspace_slug: string;
  company_name: string;
  company_logo_url: string | null;
  membership_id: string;
  role: AuthUser["role"];
  joined_at: string;
};

export type LoginInput = {
  email: string;
  password: string;
  role?: AuthUser["role"];
};

export type LoginResult =
  | { status: "email_verification_required"; verification_token: string; email: string; first_name: string }
  | { status: "mfa_required"; mfa_token: string; first_name: string }
  | { status: "authenticator_setup_required"; token: string; user: AuthUser };

export type EmailVerificationResult = {
  status: "email_verification_required";
  verification_token: string;
  email: string;
  first_name: string;
};

export type SignUpInput = {
  full_name: string;
  email: string;
  password: string;
  confirmation: string;
  accepted_terms: boolean;
};

export type AuthenticatorSetup = {
  manual_key: string;
  otpauth_uri: string;
  backup_codes: string[];
};

export type Company = {
  company_id: string;
  company_name: string;
  company_number: string | null;
  company_size: string;
  sector: string;
  phone: string | null;
  registered_address: string;
  company_logo_url: string | null;
};

export type CompanyInput = {
  company_name: string;
  company_number: string;
  company_size: string;
  sector: string;
  phone: string;
  registered_address: string;
  /** The URL returned by upload_company_logo; empty for no logo. */
  company_logo_url: string;
};

export type Workspace = {
  workspace_id: string;
  workspace_name: string;
  workspace_slug: string;
  data_region: string;
  reporting_period: string;
};

export type WorkspaceInput = Omit<Workspace, "workspace_id">;

export type InviteRole = "admin" | "supervisor" | "operator";

export type Invite = {
  invite_id: string;
  email: string;
  role: InviteRole;
  status: "pending" | "expired";
  expires_at: string;
  invited_at?: string;
  /** Only on create and resend: false means Postmark did not accept the email. */
  email_sent?: boolean;
};

export type InviteInput = { email: string; role: InviteRole };

export type OnboardingData = {
  onboarding_step: AuthUser["onboarding_step"];
  company: Company | null;
  workspace: Workspace | null;
  invites: Invite[];
};

export type TeamMember = {
  user_id: string;
  full_name: string;
  email: string;
  role: InviteRole;
  status: "active";
  last_active_at: string | null;
  is_owner: boolean;
  is_current_user: boolean;
};

export type TeamState = {
  members: TeamMember[];
  invites: Invite[];
};

export type InvitePreview = {
  email: string;
  role: InviteRole;
  company_name: string;
  invited_by_name: string;
  expires_at: string;
};

export type AcceptInviteInput = {
  full_name: string;
  password: string;
  confirmation: string;
  accepted_terms: boolean;
};
