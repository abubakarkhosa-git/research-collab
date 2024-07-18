# researchcollab-backend

This backend repository is currently under development.

## To run the project, execute the following commands:

```bash
npm install
npm run dev
```

## Additionally, you need to create a .env file and include the following Supabase API keys:

```
SUPABASE_URL=<your-supabase-url>
SUPABASE_KEY=<your-supabase-key>
```

## Project structure ,code style guide and branching strategy will be described later.


SETUP INSTRUCTIONS

need to install node.js 20+ version and
and run  npx supabase gen types typescript --project-id "nieenykvkjphblhvunmk" --schema public > types/supabase.ts

and then comment all code from 10 to 26 line  inside of pdf-parser in node modules 