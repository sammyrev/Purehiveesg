import EmailVerificationFlow from "./EmailVerificationFlow";

type EmailVerificationPageProps = {
  searchParams: Promise<{ name?: string }>;
};

export default async function EmailVerificationPage({ searchParams }: EmailVerificationPageProps) {
  const params = await searchParams;
  return <EmailVerificationFlow name={params.name ?? ""} />;
}
