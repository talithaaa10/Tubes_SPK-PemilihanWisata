import { ParameterView } from "./parameter-view";

export function generateStaticParams() {
  return ["C1", "C2", "C3", "C4", "C5"].map((kode) => ({ kode }));
}

export default async function ParameterPage({ params }: { params: Promise<{ kode: string }> }) {
  const { kode } = await params;
  return <ParameterView code={decodeURIComponent(kode).toUpperCase()} />;
}
