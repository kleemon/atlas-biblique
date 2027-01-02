export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/model") {
      const obj = await env.AUDIO_BUCKET.get("flow_lm_main_int8.onnx");
      if (!obj) return new Response("Fichier introuvable dans R2", { status: 404 });
      return new Response(obj.body, {
        headers: { "Content-Type": "application/octet-stream" },
          "Cache-Control": "private, max-age=3600"
      });
    }
    return env.ASSETS.fetch(request);
  }
};
