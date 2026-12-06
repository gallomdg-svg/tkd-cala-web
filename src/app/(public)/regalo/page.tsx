"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { supabaseClient } from "@/lib/supabase/client";

type Resumen = {
  total: number;
  cantidad: number;
  cuota: number;
  meta: number;
  alias: string;
};

const CEL = "11-3628-1384";
const WA =
  "https://wa.me/5491136281384?text=" +
  encodeURIComponent("Hola Mariano, te escribo por el regalo sorpresa para Sergio 🥋");

const fmt = (n: number) => "$" + Number(n || 0).toLocaleString("es-AR");

export default function RegaloPage() {
  const [d, setD] = useState<Resumen | null>(null);
  const [error, setError] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [barra, setBarra] = useState(0);

  useEffect(() => {
    supabaseClient.rpc("regalo_resumen").then(({ data, error }) => {
      if (error || !data) return setError(true);
      const r = data as Resumen;
      setD(r);
      if (r.meta > 0) setTimeout(() => setBarra(Math.min(100, Math.round((r.total * 100) / r.meta))), 100);
    });
  }, []);

  const copiar = async () => {
    if (!d?.alias) return;
    try {
      await navigator.clipboard.writeText(d.alias);
      setCopiado(true);
    } catch {}
  };

  const cuota = d?.cuota ?? 8000;

  return (
    <section className="bg-white text-gray-800">
      <div className="max-w-3xl mx-auto px-6 py-12 space-y-10">
        {/* Encabezado */}
        <div className="grid md:grid-cols-5 gap-8 items-center">
          <div className="md:col-span-2">
            <Image
              src="/images/sergio-regalo.jpg"
              alt="Sergio Cala"
              width={417}
              height={522}
              priority
              className="rounded-2xl shadow-md w-full max-w-[280px] mx-auto h-auto"
            />
          </div>
          <div className="md:col-span-3 text-center md:text-left space-y-4">
            <p className="inline-block px-3 py-1 rounded-full bg-red-600 text-white text-sm font-semibold">
              🤫 Regalo sorpresa
            </p>
            <p className="text-sm font-semibold tracking-widest uppercase text-red-600">
              Entre todos los alumnos
            </p>
            <h1 className="text-3xl md:text-4xl font-bold leading-tight">
              Un regalo para Sergio Cala
            </h1>
            <p className="text-lg text-gray-600">
              Todo el año nos enseñó, nos corrigió y nos empujó a dar un poco más.
              Le queremos devolver algo de eso con un regalo de todos, que le
              vamos a entregar en la <strong>fiesta de fin de año</strong>.
              Es una <strong>sorpresa</strong>, así que no le cuentes nada. ¡Sumate!
            </p>
          </div>
        </div>

        {/* Total recaudado */}
        <div className="rounded-2xl border shadow-sm p-8 text-center bg-gradient-to-br from-white to-red-50">
          <p className="text-sm font-semibold uppercase tracking-widest text-gray-500">
            Llevamos recaudado
          </p>
          <p className="text-5xl md:text-6xl font-extrabold text-red-600 mt-2">
            {d ? fmt(d.total) : "$ —"}
          </p>
          <p className="text-gray-600 mt-2">
            {error
              ? "No se pudo cargar el total. Probá de nuevo en un rato."
              : !d
              ? "Cargando…"
              : d.cantidad === 1
              ? "1 aporte hasta ahora"
              : `${d.cantidad} aportes hasta ahora`}
          </p>
          {d && d.meta > 0 && (
            <div className="mt-6 text-left">
              <div className="h-3 rounded-full bg-gray-200 overflow-hidden">
                <div
                  className="h-full bg-red-600 rounded-full transition-all duration-1000"
                  style={{ width: `${barra}%` }}
                />
              </div>
              <p className="text-sm text-gray-500 mt-2">
                {Math.min(100, Math.round((d.total * 100) / d.meta))}% de la meta de {fmt(d.meta)}
              </p>
            </div>
          )}
        </div>

        {/* Cuota */}
        <div className="rounded-2xl border shadow-sm p-6 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <span className="text-4xl font-extrabold text-red-600 whitespace-nowrap">{fmt(cuota)}</span>
          <span className="text-gray-700">
            es lo que pone cada uno. Si sos de los que dicen “ya fue, después lo
            hago”: este es el momento 😉
          </span>
        </div>

        {/* Cómo aportar */}
        <div className="rounded-2xl border shadow-sm p-6">
          <h2 className="text-xl font-semibold text-red-700 mb-4">Cómo aportar</h2>
          <ol className="space-y-4">
            <li className="flex gap-4">
              <span className="shrink-0 w-8 h-8 rounded-full bg-red-600 text-white grid place-items-center font-bold">1</span>
              <div>
                Poné tus <strong>{fmt(cuota)}</strong> de una de estas dos formas:
                <div className="mt-3 grid sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border p-4">
                    <p className="font-semibold">💸 Transferencia</p>
                    {d?.alias ? (
                      <>
                        <p className="text-sm text-gray-600 mt-1">
                          Alias de Mercado Pago de Mariano Gramuglia:
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <code className="px-3 py-1.5 rounded-lg bg-gray-100 border font-mono">{d.alias}</code>
                          <button
                            onClick={copiar}
                            className="px-3 py-1.5 rounded-lg border hover:bg-gray-50 text-sm"
                          >
                            {copiado ? "¡Copiado!" : "Copiar"}
                          </button>
                        </div>
                      </>
                    ) : (
                      <p className="text-sm text-gray-600 mt-1">Pedile el alias a Mariano Gramuglia.</p>
                    )}
                  </div>
                  <div className="rounded-xl border p-4">
                    <p className="font-semibold">💵 Efectivo</p>
                    <p className="text-sm text-gray-600 mt-1">
                      Dáselo a <strong>Mariano Gramuglia</strong> en la clase.
                    </p>
                  </div>
                </div>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="shrink-0 w-8 h-8 rounded-full bg-red-600 text-white grid place-items-center font-bold">2</span>
              <div>
                Si transferiste, avisale a Mariano al{" "}
                <a href={WA} target="_blank" rel="noopener noreferrer" className="text-red-600 font-semibold hover:underline">
                  {CEL}
                </a>{" "}
                así queda registrado.
              </div>
            </li>
            <li className="flex gap-4">
              <span className="shrink-0 w-8 h-8 rounded-full bg-red-600 text-white grid place-items-center font-bold">3</span>
              <div>Mirá cómo crece el total en esta página. El regalo se entrega en la fiesta de fin de año.</div>
            </li>
          </ol>
        </div>

        <div className="rounded-2xl border shadow-sm p-6 flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-left">
          <figure className="shrink-0 flex flex-col items-center">
            <Image
              src="/images/mariano-regalo.jpg"
              alt="Mariano Gramuglia"
              width={240}
              height={240}
              className="w-28 h-28 rounded-full object-cover shadow-md ring-4 ring-red-100 -rotate-3"
            />
            <figcaption className="mt-2 text-xs text-gray-500 italic max-w-[9rem] text-center">
              Para los que no me conocen: este soy yo 👋
            </figcaption>
          </figure>
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-red-700">¿Dudas o consultas?</h2>
            <p className="text-gray-700 mt-1">
              Escribile o llamalo a <strong>Mariano Gramuglia</strong> al <strong>{CEL}</strong>.
            </p>
          </div>
          <a
            href={WA}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 px-5 py-2.5 rounded-full bg-green-600 text-white font-medium hover:bg-green-700 transition-colors"
          >
            Escribir por WhatsApp
          </a>
        </div>

        <div className="text-center space-y-2">
          <p className="italic text-gray-500">
            Cortesía, integridad, perseverancia, autocontrol y espíritu indomable.
            <br />Y también gratitud. 🥋
          </p>
          <p className="text-sm text-gray-400">
            Los aportes son anónimos: acá solo se ve el total. 🤫 ¡Shhh! Que el profe no se entere.
          </p>
        </div>
      </div>
    </section>
  );
}
