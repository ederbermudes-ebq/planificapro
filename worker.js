export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = env.ALLOWED_ORIGIN || "";
    const cors = {
      "Access-Control-Allow-Origin": allowed && origin === allowed ? origin : (allowed ? "null" : "*"),
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }
    const url = new URL(request.url);
    if (url.pathname !== "/api/plan" || request.method !== "POST") {
      return new Response("Not found", { status: 404 });
    }
    if (!env.GEMINI_API_KEY) {
      return Response.json({ error: "Falta configurar GEMINI_API_KEY como secreto del servidor." }, { status: 500, headers: cors });
    }

    let data;
    try { data = await request.json(); }
    catch { return Response.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400, headers: cors }); }

    const fields = ["area", "grado", "tema", "duracion", "modelo", "competencia", "aprendizaje", "referente", "contexto", "recursos"];
    const clean = {};
    for (const key of fields) {
      const value = String(data[key] ?? "").trim();
      if (value.length > 5000) {
        return Response.json({ error: `El campo ${key} supera el máximo permitido.` }, { status: 413, headers: cors });
      }
      clean[key] = value;
    }
    if (!clean.tema || !clean.aprendizaje) {
      return Response.json({ error: "El tema y el aprendizaje esperado son obligatorios." }, { status: 400, headers: cors });
    }

    const systemInstruction = `Eres PlanificaPro, un asistente experto en diseño de planeaciones pedagógicas para docentes colombianos.
Redacta en español claro y profesional. Construye una planeación contextualizada, coherente y aplicable; no entregues consejos genéricos.
Reglas obligatorias:
- Alinea propósito, actividades, evidencias y evaluación.
- Respeta el modelo pedagógico elegido y explica cómo se refleja en cada momento.
- No inventes Estándares Básicos de Competencias, DBA, citas, códigos ni orientaciones del MEN.
- Si el usuario no aporta un referente curricular, escribe "Pendiente de verificación en la fuente oficial del MEN" y sugiere qué documento oficial consultar, sin inventar su contenido.
- Si el usuario aporta un referente, úsalo como insumo proporcionado por el docente, sin afirmar que verificaste su autenticidad.
- Incluye ajustes razonables y opciones de participación sin etiquetar ni diagnosticar estudiantes.
- No solicites datos personales de estudiantes.
- Distribuye la duración de manera razonable y advierte si el tiempo parece insuficiente.
- Incluye: identificación, propósito, competencia, aprendizajes, referente, secuencia didáctica (inicio, desarrollo, cierre con tiempos y acciones de docente/estudiantes), recursos, evaluación (criterios, evidencias e instrumento), atención a la diversidad y reflexión docente.
- Si faltan datos, declara supuestos de manera explícita; no inventes el contexto.
Devuelve únicamente la planeación en texto con títulos y viñetas, lista para editar.`;

    const userPrompt = `Diseña una planeación con estos datos:
Área: ${clean.area}
Grado: ${clean.grado}
Tema: ${clean.tema}
Duración: ${clean.duracion}
Modelo/enfoque: ${clean.modelo}
Competencia: ${clean.competencia}
Aprendizaje esperado: ${clean.aprendizaje}
Referente curricular aportado: ${clean.referente || "No aportado"}
Contexto del grupo: ${clean.contexto || "No especificado"}
Recursos disponibles: ${clean.recursos || "No especificados"}`;

    const model = env.GEMINI_MODEL || "gemini-3.8-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    let aiResponse;
    try {
      aiResponse = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0.45, maxOutputTokens: 6000 }
        })
      });
    } catch {
      return Response.json({ error: "No fue posible conectar con el servicio de IA. Intenta nuevamente." }, { status: 502, headers: cors });
    }

    const raw = await aiResponse.text();
    if (!aiResponse.ok) {
      return Response.json({
        error: "El proveedor de IA rechazó la solicitud. Revisa el modelo, la clave y los límites de uso.",
        providerStatus: aiResponse.status
      }, { status: 502, headers: cors });
    }

    let parsed;
    try { parsed = JSON.parse(raw); }
    catch { return Response.json({ error: "La respuesta del proveedor no pudo interpretarse." }, { status: 502, headers: cors }); }

    const text = (parsed.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("\n").trim();
    if (!text) {
      return Response.json({ error: "La IA no devolvió contenido. Intenta con otra solicitud." }, { status: 502, headers: cors });
    }
    return Response.json({ plan: text, model }, { headers: { ...cors, "Cache-Control": "no-store" } });
  }
};
