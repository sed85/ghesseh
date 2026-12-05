import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  {
    ignores: [".next/**", "out/**", "android/**", "android-direct/**"],
  },
  ...nextVitals,
  ...nextTs,
];

export default eslintConfig;
