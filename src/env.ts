import { defineEnvVars } from "@sveltejs/kit/env";

const required = (name: string) => (value: string | undefined) => {
  if (!value) throw new Error(`${name} isn't set. Copy .env.example to .env.local and fill it in.`);
  return value;
};

/** Both are safe to show anyone: the database decides who can see what. They're built into the page. */
export const variables = defineEnvVars({
  PUBLIC_SUPABASE_URL: {
    public: true,
    static: true,
    schema: required("PUBLIC_SUPABASE_URL"),
    description: "Supabase dashboard > Project Settings > Data API",
  },
  PUBLIC_SUPABASE_PUBLISHABLE_KEY: {
    public: true,
    static: true,
    schema: required("PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    description: "Supabase dashboard > Project Settings > API Keys",
  },
});
