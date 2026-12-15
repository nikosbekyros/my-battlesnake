import js from "@eslint/js";
import globals from "globals";
import prettier from "eslint-config-prettier";
import sonarjs from "eslint-plugin-sonarjs";
import unicorn from "eslint-plugin-unicorn";
import eslintComments from "eslint-plugin-eslint-comments";

export default [
  {
    ignores: ["node_modules/**", "coverage/**", "dist/**"],
  },
  js.configs.recommended,
  {
    files: ["**/*.js", "**/*.mjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: globals.node,
    },
    plugins: {
      sonarjs,
      unicorn,
      "eslint-comments": eslintComments,
    },
    rules: {
      "sonarjs/cognitive-complexity": "warn",
      "sonarjs/no-identical-functions": "error",
      "unicorn/prefer-node-protocol": "error",
      "unicorn/no-array-for-each": "warn",
      "eslint-comments/no-unlimited-disable": "error",
    },
  },
  prettier,
];
