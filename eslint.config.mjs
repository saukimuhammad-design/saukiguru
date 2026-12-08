import nextVitals from "eslint-config-next/core-web-vitals"

const config = [
  ...nextVitals,
  {
    rules: {
      // Beberapa form menyinkronkan data server/localStorage ke state lokal.
      // React Compiler menandai pola ini; biarkan sebagai peringatan agar
      // tidak memblokir build, tetapi tetap terlihat untuk refactor nanti.
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
    ],
  },
]

export default config
