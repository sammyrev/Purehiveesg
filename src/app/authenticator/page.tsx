import AuthenticatorFlow from "./AuthenticatorFlow";

type AuthenticatorPageProps = {
  searchParams: Promise<{ mode?: string; name?: string }>;
};

export default async function AuthenticatorPage({ searchParams }: AuthenticatorPageProps) {
  const params = await searchParams;
  const mode = params.mode === "setup" ? "setup" : "verify";
  const name = params.name || "Joseph";

  return <AuthenticatorFlow mode={mode} name={name} />;
}
