# Architecture decisions

- Store editable public portfolio sections as keyed JSON records in Lovable Cloud and serve them through public-read functions; use authenticated, role-checked functions for every write. Why: the owner needs flexible editing without exposing write access or privileged keys to visitors.
- Keep administrator roles in `public.user_roles` and personal account fields in owner-only `public.profiles`; assign elevated roles only to a verified allowlisted identity. Why: profile data stays private and editor access cannot be self-granted from client code.
- Register the generated Supabase bearer attacher in `src/start.ts` for protected server functions. Why: the server must receive a validated user session while database row policies remain authoritative.