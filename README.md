# BKD grocery storefront

Use Node 24 and npm. Install with `npm ci`, copy .env.example to .env.local and set ADMIN_PASSWORD to a long random value. Run `npm run dev` and visit http://localhost:3000. Use /admin to sign in. To test the production build use `npm run build && npm start`.

## Demo

Leave both Supabase variables empty for a local single-process demo. The first mutation creates local.json from seed.json. Uploaded assets go to public/uploads. Keep local test data private and use fictitious details. This mode is disabled on Vercel. Pricing, packaging, stock, featured items, popularity ranking and reviews are illustrative. Popularity prioritizes featured products. Replace sample data and update the demo notices, contact and footer in app/[[...path]]/page.tsx before launch. Replace the Logo component there and the decorative WebGL layer in app/Scene.tsx independently.

## Supabase and Vercel

1. In a fresh Supabase project run setup.sql once in SQL Editor. This creates tables, RLS policies, transactional customer and order insertion, a public-read products bucket and the 99 demo products. Local changes do not migrate automatically.
2. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the server only. Set ADMIN_PASSWORD for the owner. The signed HTTP-only cookie expires in eight hours. Rotating the password invalidates sessions.
3. Set NEXT_PUBLIC_WHATSAPP_NUMBER to international digits only including country code. Rebuild after changes. Without a number checkout still records a pending request and displays the draft. With a number the shopper must send it in WhatsApp. The store checks the message and updates status manually. Pending requests do not reserve or decrement inventory.
4. Import this project root into Vercel with the Next.js preset and the same environment variables. Test sign-in, image uploads, ordering, confirmation and pickup in a staging project before live use. Configure request limits for login and checkout at the deployment firewall and establish privacy and retention policies for customer data. The catalogue currently fetches rows in batches and filters in the browser. Move filtering and pagination into database queries for large inventories.

Images in public are generated examples and may differ from actual packaging or quantities. Upload verified photos through the admin dashboard. Image uploads support JPEG, PNG and WebP up to 2 MB.
