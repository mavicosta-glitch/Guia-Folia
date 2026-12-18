import { getSiteData } from "@/lib/supabase/server";
import { GuiaFoliaApp } from "@/components/GuiaFoliaApp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { blocos, locais, categorias, anuncios, emergencias, config } =
    await getSiteData();

  return (
    <GuiaFoliaApp
      blocos={blocos}
      locais={locais}
      categorias={categorias}
      anuncios={anuncios}
      emergencias={emergencias}
      config={config}
    />
  );
}
