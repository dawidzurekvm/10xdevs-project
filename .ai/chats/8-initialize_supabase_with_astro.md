# Initialize Supabase with Astro
_Exported on 10/12/2025 at 20:14:42 GMT+2 from Cursor (1.7.44)_

---

**User**

@api-supabase-astro-init.mdc 

---

**Cursor**

```typescript
import { createClient } from '@supabase/supabase-js';

import type { Database } from './database.types.ts';

const supabaseUrl = import.meta.env.SUPABASE_URL;
const supabaseAnonKey = import.meta.env.SUPABASE_KEY;

export const supabaseClient = createClient<Database>(supabaseUrl, supabaseAnonKey);

```

```typescript
import { defineMiddleware } from 'astro:middleware';

import { supabaseClient } from '../db/supabase.client.ts';

export const onRequest = defineMiddleware((context, next) => {
  context.locals.supabase = supabaseClient;
  return next();
});

```

```typescript
*** Begin Patch
*** Delete File: src/env.d.ts
*** End Patch
```

```typescript
/// <reference types="astro/client" />

import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './db/database.types.ts';

declare global {
  namespace App {
    interface Locals {
      supabase: SupabaseClient<Database>;
    }
  }
}

interface ImportMetaEnv {
  readonly SUPABASE_URL: string;
  readonly SUPABASE_KEY: string;
  readonly OPENROUTER_API_KEY: string;
  // more env variables...
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

```

## Supabase Setup

- Added `supabaseClient` bootstrap in `src/db/supabase.client.ts` and wired it into Astro middleware so `context.locals.supabase` is ready each request.
- Expanded `src/env.d.ts` with Astro/Supabase typings while keeping existing env entries.

```1:9:src/db/supabase.client.ts
import { createClient } from '@supabase/supabase-js';

import type { Database } from './database.types.ts';

// ... existing code ...
```

```1:9:src/middleware/index.ts
import { defineMiddleware } from 'astro:middleware';

import { supabaseClient } from '../db/supabase.client.ts';

// ... existing code ...
```

```1:16:src/env.d.ts
/// <reference types="astro/client" />

import type { SupabaseClient } from '@supabase/supabase-js';

// ... existing code ...
```

Next steps: run `npm run lint` or `npm run build` to confirm everything passes. Ensure `SUPABASE_URL` and `SUPABASE_KEY` are defined in your environment before using the client.

```typescript
import { createClient } from '@supabase/supabase-js';

import type { Database } from './database.types.ts';

// ... existing code ...
```

```typescript
import { defineMiddleware } from 'astro:middleware';

import { supabaseClient } from '../db/supabase.client.ts';

// ... existing code ...
```

```typescript
/// <reference types="astro/client" />

import type { SupabaseClient } from '@supabase/supabase-js';

// ... existing code ...
```

---

**User**

For the code present, we get this error:
```
Replace `'@supabase/supabase-js'` with `"@supabase/supabase-js"`
```
How can I resolve this? If you propose a fix, please make it concise.

---

**Cursor**

That ESLint rule wants double quotes. The quickest fix is to let ESLint apply its autofix across the project:

- `npm run lint:fix`

If you’d rather change the rule, adjust the `quotes` setting in your ESLint config.

