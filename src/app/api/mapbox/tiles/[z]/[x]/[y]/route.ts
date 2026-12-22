import { NextResponse, type NextRequest } from "next/server";

const MAPBOX_STYLE = "mapbox/streets-v12";

function parseTileParam(raw: string, min: number, max: number): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < min || value > max) return null;
  return value;
}

/**
 * Proxy server-side de tiles Mapbox (Styles API 512px).
 * Mantém MAPBOX_ACCESS_TOKEN exclusivamente no servidor, sem expor a chave
 * no bundle JS nem nas requisições de rede do navegador.
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ z: string; x: string; y: string }> }
) {
  const { z: zRaw, x: xRaw, y: yRaw } = await context.params;

  const z = parseTileParam(zRaw, 0, 20);
  if (z === null) {
    return NextResponse.json({ error: "Parâmetro z inválido" }, { status: 400 });
  }

  const maxCoord = Math.pow(2, z) - 1;
  const x = parseTileParam(xRaw, 0, maxCoord);
  const y = parseTileParam(yRaw, 0, maxCoord);

  if (x === null || y === null) {
    return NextResponse.json(
      { error: "Coordenadas de tile inválidas" },
      { status: 400 }
    );
  }

  const token = process.env.MAPBOX_ACCESS_TOKEN?.trim();

  // Se o token ainda não tiver sido configurado na Vercel, faz fallback temporário
  // seguro para não deixar o mapa em branco enquanto a variável é adicionada.
  if (!token) {
    const fallbackUrl = `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
    try {
      const osmRes = await fetch(fallbackUrl, {
        headers: {
          "User-Agent": "GuiaFoliaBA/1.0 (https://github.com/mavicosta-glitch/Guia-Folia)",
        },
        next: { revalidate: 86400 },
      });

      if (!osmRes.ok) {
        return new NextResponse("Tile indisponível", { status: 502 });
      }

      const buffer = await osmRes.arrayBuffer();
      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type": osmRes.headers.get("content-type") ?? "image/png",
          "Cache-Control":
            "public, max-age=3600, s-maxage=86400, stale-while-revalidate=3600",
          "X-Map-Provider": "fallback-osm-missing-mapbox-token",
        },
      });
    } catch {
      return new NextResponse("Erro ao carregar tile", { status: 502 });
    }
  }

  const mapboxUrl = `https://api.mapbox.com/styles/v1/${MAPBOX_STYLE}/tiles/512/${z}/${x}/${y}?access_token=${encodeURIComponent(
    token
  )}`;

  try {
    const upstream = await fetch(mapboxUrl, {
      next: { revalidate: 604800 }, // 7 dias no cache de servidor/CDN
    });

    if (!upstream.ok) {
      return new NextResponse("Erro ao obter tile Mapbox", {
        status: upstream.status === 404 ? 404 : 502,
      });
    }

    const buffer = await upstream.arrayBuffer();
    const contentType = upstream.headers.get("content-type") ?? "image/png";

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control":
          "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
        "X-Map-Provider": "mapbox",
      },
    });
  } catch {
    return new NextResponse("Falha de rede ao consultar Mapbox", {
      status: 502,
    });
  }
}
