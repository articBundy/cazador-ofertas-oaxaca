export async function fetchConProxy(
    urlDestino: string,
    headers: Record<string, string>
): Promise<Response> {
    const proxyBase = process.env.PROXY_URL?.trim();

    if (!proxyBase) {
        return fetch(urlDestino, { headers });
    }

    const urlFinal = `${proxyBase}?url=${encodeURIComponent(urlDestino)}`;
    return fetch(urlFinal, { headers });
}