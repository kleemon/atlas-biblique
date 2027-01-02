export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/data/voix/")) {
      const key = url.pathname.slice(1); // enlève le "/" initial -> "data/voix/xxx.onnx"
      const obj = await env.AUDIO_BUCKET.get(key);
      if (!obj) return new Response("Not found", { status: 404 });

      return new Response(obj.body, {
        headers: {
          "Content-Type": "application/octet-stream",
          "Cache-Control": "private, max-age=3600"
        }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
