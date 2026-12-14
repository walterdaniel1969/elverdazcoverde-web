// Puente del panel ELVERDAZCOVERDE — Cloudflare Worker (gratis)
// El dueño NUNCA ve GitHub ni llaves: entra al panel con una clave simple.
// La llave de GitHub vive acá, como secreto del Worker, y solo puede
// tocar el repositorio de esta web.
//
// Secretos/variables a cargar en Cloudflare (Settings > Variables and secrets):
//   PANEL_CLAVE    -> la clave simple que le das al dueño (ej. una palabra + números)
//   GITHUB_TOKEN   -> llave fine-grained de GitHub, solo este repo, Contents: Read and write
//   GITHUB_DUENO   -> walterdaniel1969   (variable común, no secreta)
//   GITHUB_REPO    -> elverdazcoverde-web (variable común, no secreta)
//   ORIGEN_PERMITIDO -> https://walterdaniel1969.github.io (variable común)

const RAMA = "main";

function cors(env) {
  return {
    "Access-Control-Allow-Origin": env.ORIGEN_PERMITIDO || "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Clave-Panel",
  };
}
function json(env, datos, status = 200) {
  return new Response(JSON.stringify(datos), {
    status,
    headers: { "Content-Type": "application/json", ...cors(env) },
  });
}
// Comparación en tiempo constante para la clave
function claveOk(env, recibida) {
  const esperada = env.PANEL_CLAVE || "";
  if (!esperada || !recibida || recibida.length !== esperada.length) return false;
  let dif = 0;
  for (let i = 0; i < esperada.length; i++) dif |= esperada.charCodeAt(i) ^ recibida.charCodeAt(i);
  return dif === 0;
}
function api(env, ruta, opciones = {}) {
  return fetch(
    `https://api.github.com/repos/${env.GITHUB_DUENO}/${env.GITHUB_REPO}/contents/${ruta}`,
    {
      ...opciones,
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "panel-elverdazcoverde",
        ...(opciones.headers || {}),
      },
    }
  );
}
async function leerGaleria(env) {
  const r = await api(env, `galeria.json?ref=${RAMA}`);
  if (!r.ok) throw new Error("No se pudo leer la galería (" + r.status + ")");
  const d = await r.json();
  const texto = decodeURIComponent(escape(atob(d.content.replace(/\n/g, ""))));
  return { sha: d.sha, items: JSON.parse(texto) };
}
async function guardarGaleria(env, items, sha, mensaje) {
  const base64 = btoa(unescape(encodeURIComponent(JSON.stringify(items, null, 1))));
  const r = await api(env, "galeria.json", {
    method: "PUT",
    body: JSON.stringify({ message: mensaje, content: base64, branch: RAMA, sha }),
  });
  if (!r.ok) throw new Error("No se pudo guardar la galería (" + r.status + ")");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: cors(env) });

    // La clave viaja en el encabezado, nunca en la dirección
    if (!claveOk(env, request.headers.get("X-Clave-Panel"))) {
      return json(env, { error: "Clave incorrecta." }, 401);
    }

    try {
      if (url.pathname === "/galeria" && request.method === "GET") {
        const g = await leerGaleria(env);
        return json(env, { items: g.items });
      }

      if (url.pathname === "/publicar" && request.method === "POST") {
        const { titulo, foto_base64 } = await request.json();
        const t = String(titulo || "").trim().slice(0, 120);
        if (!t) return json(env, { error: "Falta el título." }, 400);
        // Solo JPEG en base64, tamaño razonable (la foto ya viene achicada del celular)
        if (!foto_base64 || !/^[A-Za-z0-9+/=]+$/.test(foto_base64) || foto_base64.length > 3_000_000) {
          return json(env, { error: "La foto no es válida o es demasiado grande." }, 400);
        }
        const nombre = "assets/foto_" + Date.now() + ".jpg";
        const subida = await api(env, nombre, {
          method: "PUT",
          body: JSON.stringify({ message: "Foto nueva: " + t, content: foto_base64, branch: RAMA }),
        });
        if (!subida.ok) throw new Error("GitHub rechazó la foto (" + subida.status + ")");
        const g = await leerGaleria(env);
        g.items.unshift({ src: nombre, titulo: t });
        await guardarGaleria(env, g.items, g.sha, "Galería: " + t);
        return json(env, { ok: true, src: nombre });
      }

      if (url.pathname === "/borrar" && request.method === "POST") {
        const { indice } = await request.json();
        const g = await leerGaleria(env);
        const i = Number(indice);
        if (!Number.isInteger(i) || i < 0 || i >= g.items.length) {
          return json(env, { error: "Foto no encontrada." }, 400);
        }
        const [sacada] = g.items.splice(i, 1);
        await guardarGaleria(env, g.items, g.sha, "Galería: sacar " + sacada.titulo);
        return json(env, { ok: true });
      }

      return json(env, { error: "Ruta no encontrada." }, 404);
    } catch (e) {
      return json(env, { error: e.message || "Error inesperado." }, 500);
    }
  },
};
