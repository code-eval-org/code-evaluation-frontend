import { CodeWorkspace } from "@/components/CodeWorkspace";

export const dynamic = "force-dynamic";

export default function Home() {
  const apiBaseUrl = process.env.API_BASE_URL ?? "";

  return <CodeWorkspace initialApiBaseUrl={apiBaseUrl} />;
}
