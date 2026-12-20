export type AuthUser = {
  user_id: string;
  full_name: string;
  email: string;
  role: "admin" | "supervisor" | "operator";
  company_id: string | null;
  authenticator_enabled: boolean;
  onboarding_step: "authenticator" | "company" | "workspace" | "invites" | "complete";
};

export type LoginInput = {
  email: string;
  password: string;
  role?: AuthUser["role"];
};

export type LoginResult =
  | { status: "mfa_required"; mfa_token: string; first_name: string }
  | { status: "authenticator_setup_required"; token: string; user: AuthUser };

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
};

export type CompanyInput = {
  company_name: string;
  company_number: string;
  company_size: string;
  sector: string;
  phone: string;
  registered_address: string;
};

export type Workspace = {
  workspace_id: string;
  workspace_name: string;
  workspace_slug: string;
  data_region: string;
  reporting_period: string;
};

export type WorkspaceInput = Omit<Workspace, "workspace_id">;

export type InviteRole = "supervisor" | "operator";

export type Invite = {
  invite_id: string;
  email: string;
  role: InviteRole;
  status: "pending" | "accepted" | "revoked";
  expires_at: string;
};

export type InviteInput = { email: string; role: InviteRole };

export type OnboardingData = {
  onboarding_step: AuthUser["onboarding_step"];
  company: Company | null;
  workspace: Workspace | null;
  invites: Invite[];
};
