// A messaging app may preview this URL. Opening it never consumes the link
// or changes the booking. Only the authenticated form can do that.
export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const headers = {
    "Cache-Control": "private, no-store",
    "Referrer-Policy": "no-referrer",
    "X-Robots-Tag": "noindex, nofollow, noarchive",
  };
  if (!/^[A-Za-z0-9_-]{22}$/.test(code)) {
    return new Response("Link jest niepełny. Otwórz go ponownie z SMS-a.", { status: 404, headers });
  }
  return new Response(null, {
    status: 303,
    headers: { ...headers, Location: `/rozmowa#rezerwacja=${code}` },
  });
}
