import { LoginPage } from "@tgoliveira/secure-auth/react";

type Props = { searchParams: Promise<{ step?: string | string[] }> };

export default async function Page({ searchParams }: Props) {
  const params = await searchParams;
  return <LoginPage twoStep autoSubmitSavedLogin initialPasswordStep={params.step === "password"} />;
}
