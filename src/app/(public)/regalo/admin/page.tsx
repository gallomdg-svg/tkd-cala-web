"use client";

import { useEffect, useState } from "react";
import { supabaseClient } from "@/lib/supabase/client";

// Panel del organizador del regalo. Protegido con contraseña propia
// (no usa el login del sitio, porque el profe es admin y no tiene que verlo).

type Aporte = { id: string; nombre: string; monto: number; fecha: string };
type Datos = {
  total: number;
  cantidad: number;
  cuota: number;
  meta: number;
  alias: string;
  aportes: Aporte[];
};

const fmt = (n: number) => "$" + Number(n || 0).toLocaleString("es-AR");
const KEY = "regaloPass";

async function rpc(fn: string, args: Record<string, unknown>): Promise<Datos> {
  const { data, error } = await supabaseClient.rpc(fn, args);
  if (error) {
    throw new Error(error.code === "28P01" ? "Contraseña incorrecta" : error.message);
  }
  const d = data as { resumen: Omit<Datos, "aportes">; aportes: Aporte[] };
  return { ...d.resumen, aportes: d.aportes };
}

const input =
  "border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500 min-w-0";
const btn =
  "px-4 py-2.5 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 transition-colors";
const btnGhost = "px-4 py-2.5 rounded-lg border hover:bg-gray-50 transition-colors";

export default function RegaloAdminPage() {
  const [pass, setPass] = useState("");
  const [d, setD] = useState<Datos | null>(null);
  const [loginMsg, setLoginMsg] = useState("");
  const [nombre, setNombre] = useState("");
  const [monto, setMonto] = useState("8000");
  const [addMsg, setAddMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [cfg, setCfg] = useState({ alias: "", cuota: "8000", meta: "0" });
  const [cfgMsg, setCfgMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [shareMsg, setShareMsg] = useState("");

  const cargar = (datos: Datos) => {
    setD(datos);
    setCfg({ alias: datos.alias || "", cuota: String(datos.cuota), meta: String(datos.meta || 0) });
  };

  const entrar = async (p: string) => {
    try {
      const datos = await rpc("regalo_admin_listar", { p_pass: p });
      cargar(datos);
      setMonto(String(datos.cuota));
      try { sessionStorage.setItem(KEY, p); } catch {}
    } catch (e) {
      setLoginMsg((e as Error).message);
      try { sessionStorage.removeItem(KEY); } catch {}
    }
  };

  useEffect(() => {
    let guardada = "";
    try { guardada = sessionStorage.getItem(KEY) || ""; } catch {}
    if (!guardada) return;
    rpc("regalo_admin_listar", { p_pass: guardada })
      .then((datos) => {
        setPass(guardada);
        setD(datos);
        setCfg({ alias: datos.alias || "", cuota: String(datos.cuota), meta: String(datos.meta || 0) });
        setMonto(String(datos.cuota));
      })
      .catch(() => {
        try { sessionStorage.removeItem(KEY); } catch {}
      });
  }, []);

  const agregar = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = nombre.trim();
    const m = Math.round(Number(monto));
    if (!n || !(m > 0)) return setAddMsg({ ok: false, t: "Completá nombre y monto" });
    try {
      cargar(await rpc("regalo_admin_agregar", { p_pass: pass, p_nombre: n, p_monto: m }));
      setAddMsg({ ok: true, t: `✔ ${n} agregado` });
      setNombre("");
      setMonto(String(d?.cuota ?? 8000));
    } catch (err) {
      setAddMsg({ ok: false, t: (err as Error).message });
    }
  };

  const quitar = async (a: Aporte) => {
    if (!confirm(`¿Quitar el aporte de ${a.nombre}?`)) return;
    try {
      cargar(await rpc("regalo_admin_quitar", { p_pass: pass, p_id: a.id }));
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const guardarCfg = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      cargar(
        await rpc("regalo_admin_config", {
          p_pass: pass,
          p_alias: cfg.alias,
          p_cuota: Math.round(Number(cfg.cuota)) || 8000,
          p_meta: Math.round(Number(cfg.meta)) || 0,
        })
      );
      setCfgMsg({ ok: true, t: "✔ Guardado" });
    } catch (err) {
      setCfgMsg({ ok: false, t: (err as Error).message });
    }
  };

  const linkPublico = () => window.location.origin + "/regalo";

  const whatsapp = () => {
    const txt = `🥋 ¡Hola! Entre todos le vamos a hacer un regalo a Sergio Cala y se lo entregamos en la fiesta de fin de año. Ponemos ${fmt(
      d?.cuota ?? 8000
    )} cada uno: transferencia a mi alias de Mercado Pago ${
      d?.alias || "mdgramuglia.mp"
    } o en efectivo en la clase. Acá podés ver cuánto llevamos juntado: ${linkPublico()}`;
    window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank");
  };

  const copiarLink = async () => {
    try {
      await navigator.clipboard.writeText(linkPublico());
      setShareMsg("✔ Link copiado");
    } catch {
      setShareMsg(linkPublico());
    }
  };

  const salir = () => {
    try { sessionStorage.removeItem(KEY); } catch {}
    setD(null);
    setPass("");
  };

  // ---------- Login ----------
  if (!d) {
    return (
      <section className="bg-white text-gray-800">
        <div className="max-w-sm mx-auto px-6 py-20 text-center">
          <h1 className="text-2xl font-bold">Panel del regalo</h1>
          <p className="text-gray-500 mt-1">Solo para el organizador</p>
          <form
            className="mt-6 flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              setLoginMsg("");
              entrar(pass);
            }}
          >
            <input
              type="password"
              className={input}
              placeholder="Contraseña"
              autoComplete="current-password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              required
            />
            <button className={btn}>Entrar</button>
            {loginMsg && <p className="text-sm text-red-600">{loginMsg}</p>}
          </form>
        </div>
      </section>
    );
  }

  // ---------- Panel ----------
  return (
    <section className="bg-white text-gray-800">
      <div className="max-w-3xl mx-auto px-6 py-10 space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Regalo para Sergio Cala</h1>
          <p className="text-gray-500">Panel del organizador</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl border shadow-sm p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">Recaudado</p>
            <p className="text-3xl font-extrabold text-red-600 mt-1">{fmt(d.total)}</p>
          </div>
          <div className="rounded-2xl border shadow-sm p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">Aportantes</p>
            <p className="text-3xl font-extrabold mt-1">{d.cantidad}</p>
          </div>
        </div>

        <div className="rounded-2xl border shadow-sm p-5">
          <h2 className="font-semibold mb-3">Agregar aporte</h2>
          <form onSubmit={agregar} className="flex flex-wrap gap-3">
            <input
              className={`${input} flex-1 basis-52`}
              placeholder="Nombre y apellido"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
            <input
              className={`${input} w-32`}
              type="number"
              min={1}
              step={1}
              placeholder="Monto"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              required
            />
            <button className={btn}>Agregar</button>
          </form>
          {addMsg && (
            <p className={`text-sm mt-2 ${addMsg.ok ? "text-green-700" : "text-red-600"}`}>{addMsg.t}</p>
          )}
        </div>

        <div className="rounded-2xl border shadow-sm p-5">
          <h2 className="font-semibold mb-3">Quiénes pusieron</h2>
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs uppercase tracking-wider text-gray-500 border-b">
                <th className="py-2 pr-2">#</th>
                <th className="py-2 pr-2">Nombre</th>
                <th className="py-2 pr-2">Fecha</th>
                <th className="py-2 pr-2 text-right">Monto</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {d.aportes.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-3 text-gray-500">Todavía no hay aportes.</td>
                </tr>
              )}
              {d.aportes.map((a, i) => (
                <tr key={a.id} className="border-b last:border-0">
                  <td className="py-2.5 pr-2 text-gray-400 text-sm">{i + 1}</td>
                  <td className="py-2.5 pr-2">{a.nombre}</td>
                  <td className="py-2.5 pr-2 text-gray-500 text-sm whitespace-nowrap">
                    {a.fecha ? a.fecha.split("-").reverse().join("/") : ""}
                  </td>
                  <td className="py-2.5 pr-2 text-right tabular-nums whitespace-nowrap">{fmt(a.monto)}</td>
                  <td className="py-2.5 text-right">
                    <button
                      onClick={() => quitar(a)}
                      className="text-sm text-gray-400 hover:text-red-600 px-2"
                    >
                      Quitar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-2xl border shadow-sm p-5">
          <h2 className="font-semibold mb-3">Datos que ven los alumnos</h2>
          <form onSubmit={guardarCfg} className="space-y-3">
            <div className="flex flex-wrap gap-3">
              <label className="flex-1 basis-60 text-sm text-gray-500">
                Alias / CBU para transferir (opcional)
                <input
                  className={`${input} w-full mt-1 text-gray-800`}
                  placeholder="ej. mariano.gramuglia"
                  value={cfg.alias}
                  onChange={(e) => setCfg({ ...cfg, alias: e.target.value })}
                />
              </label>
              <label className="w-32 text-sm text-gray-500">
                Cuota
                <input
                  className={`${input} w-full mt-1 text-gray-800`}
                  type="number"
                  min={1}
                  value={cfg.cuota}
                  onChange={(e) => setCfg({ ...cfg, cuota: e.target.value })}
                />
              </label>
              <label className="w-32 text-sm text-gray-500">
                Meta (0 = sin meta)
                <input
                  className={`${input} w-full mt-1 text-gray-800`}
                  type="number"
                  min={0}
                  value={cfg.meta}
                  onChange={(e) => setCfg({ ...cfg, meta: e.target.value })}
                />
              </label>
            </div>
            <button className={btn}>Guardar</button>
            {cfgMsg && (
              <p className={`text-sm ${cfgMsg.ok ? "text-green-700" : "text-red-600"}`}>{cfgMsg.t}</p>
            )}
          </form>
        </div>

        <div className="rounded-2xl border shadow-sm p-5">
          <h2 className="font-semibold mb-3">Compartir con los alumnos</h2>
          <div className="flex flex-wrap gap-3">
            <button onClick={whatsapp} className={btn}>Enviar por WhatsApp</button>
            <button onClick={copiarLink} className={btnGhost}>Copiar link</button>
            <a href="/regalo" target="_blank" className={btnGhost}>Ver página pública</a>
            <button onClick={salir} className={btnGhost}>Salir</button>
          </div>
          {shareMsg && <p className="text-sm mt-2 text-gray-600">{shareMsg}</p>}
        </div>
      </div>
    </section>
  );
}
