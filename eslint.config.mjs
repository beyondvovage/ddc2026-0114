import next from "eslint-config-next"

const config = [
  {
    ignores: ["node_modules/**", ".next/**", "public/**"],
  },
  ...next,
  {
    rules: {
      "react/no-unescaped-entities": "off",
      "@next/next/no-img-element": "off",
    },
  },
]

export default config
