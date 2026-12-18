import blocosData from "@/data/blocos.json";
import locaisData from "@/data/locais.json";
import type { Bloco, LocalServico } from "@/types";
import { GuiaFoliaApp } from "@/components/GuiaFoliaApp";

export default function HomePage() {
  const blocos = blocosData as Bloco[];
  const locais = locaisData as LocalServico[];

  return <GuiaFoliaApp blocos={blocos} locais={locais} />;
}
