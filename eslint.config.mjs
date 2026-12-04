import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    ".vercel/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Build artefacts the deploy writes back, not source.
    "**/vercel-deploy*.log",
  ]),
  {
    rules: {
      // We synchronise persisted state (locale, wallet, stats) with localStorage
      // on mount — unavoidable for persist-to-client data. Keep the rule for
      // other reasons but don't fail the lint on these specific syncs.
      "react-hooks/set-state-in-effect": "warn",
      // Ref mutations inside event-handler-scoped helpers trigger this rule,
      // but the helpers run outside render. Downgrade to warn.
      "react-hooks/purity": "warn",
      // Accept apostrophes in French copy; mojibake-free text is more important
      // than JSX-entity hygiene here.
      "react/no-unescaped-entities": "off",
    },
  },
]);

export default eslintConfig;
