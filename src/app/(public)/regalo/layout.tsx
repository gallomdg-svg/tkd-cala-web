import type { Metadata } from "next";

// Página "oculta": no aparece en el menú ni en buscadores (es una sorpresa para el profe).
export const metadata: Metadata = {
  title: "Regalo para Sergio Cala",
  description:
    "Juntamos $8.000 cada uno para agradecerle al profe en la fiesta de fin de año.",
  robots: { index: false, follow: false },
};

export default function RegaloLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
