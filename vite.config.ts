import { defineConfig } from "@startingpoint/config"

export default defineConfig({
    fmt: {
        tabWidth: 4,
        printWidth: 100,
        semi: false,
        ignorePatterns: ["**/dist/**", "ableton-sdk/**", ".config/fallow/**"],
        overrides: [{ files: ["**/*.yml", "**/*.yaml", "**/*.cff"], options: { tabWidth: 2 } }],
    },
    lint: {
        ignorePatterns: ["**/dist/**", "ableton-sdk/**"],
    },
    run: {
        tasks: {
            fallow: "fallow --baseline .config/fallow/dead-code-baseline.json --health-baseline .config/fallow/health-baseline.json --dupes-baseline .config/fallow/dupes-baseline.json --fail-on-issues --quiet",
        },
    },
})
