# Nexora Case Manager v1.3.5: শুরু করার নির্দেশনা

## আপনার প্রজেক্ট
- GitHub: https://github.com/alimmridha71/Nexora-case-manager-
- Vercel: https://vercel.com/a3mittech/nexora-case-manager/settings/environment-variables
- Supabase: https://supabase.com/dashboard/project/uejudfehspsuqmxjitsv
- Vibe96: https://vibe96.com/sell/submit/649?step=1

## 1. VS Code-এ চালান (ব্যক্তিগত PC)
1. ZIP Extract করুন। Extract করা ফোল্ডার VS Code-এ Open Folder করুন।
2. Terminal খুলে চালান: `node --version` (Node 22+), `npm ci`, `npm run lint`, `npm test`, `npm run build`, `npm run audit:prod`।
3. কোনো command ব্যর্থ হলে **deploy করবেন না**। Error output-এর গোপন তথ্য মুছে Copilot-এ দিন।

## 2. Supabase (existing project; database delete করবেন না)
1. Project-এর SQL Editor খুলুন। পুরোনো DB হলে backup নিন এবং শুধু প্রয়োজনীয় migrations প্রয়োগ করুন।
2. নতুন/ফাঁকা DB হলে `database/schema.sql` ব্যবহার করুন। বিদ্যমান DB-তে schema.sql নির্বিচারে চালাবেন না।
3. `database/seed.sql` ব্যবহার করার আগে contents পরীক্ষা করুন।
4. Private storage bucket ও client account setup project docs অনুযায়ী যাচাই করুন।
5. Project Settings / API Keys থেকে URL, anon key এবং service-role key **শুধু নিজের Vercel dashboard-এ** বসান। Copilot chat, GitHub বা ZIP-এ নয়।

## 3. Vercel Environment Variables (Production)
- `NEXT_PUBLIC_SUPABASE_URL`: আপনার Supabase Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: আপনার Supabase anon key
- `SUPABASE_SERVICE_ROLE_KEY`: আপনার Supabase service-role key (Secret)
- `ADMIN_EMAIL`: নিজের নির্বাচিত demo admin email
- `ADMIN_PASSWORD_HASH`: `npm run hash-password` দিয়ে তৈরি hash (Secret)
- `SESSION_SECRET`: নিরাপদে তৈরি random secret (Secret)
- `ADMIN_DEFAULT_PASSWORD`: Production-এ সেট করবেন না।

Save করার পরে Production Redeploy করুন।

## 4. Demo test
- `/admin/login`: admin login পরীক্ষা করুন।
- Admin dashboard থেকে আলাদা demo client তৈরি করুন এবং temporary password নিজের কাছে রাখুন।
- `/client/login`: client login, case access, file permissions পরীক্ষা করুন।
- Demo-only data ব্যবহার করুন; বাস্তব client data নয়।

## 5. GitHub এবং Vibe96
- GitHub-এ source files commit/push করুন, `.env` বা secret কখনো নয়।
- Vercel deployment সফল হলে live login পরীক্ষা করুন।
- Vibe96-এ **পরীক্ষিত** ZIP আপলোড করুন। Audit score পূর্বানুমান করা যায় না।

## বর্তমান অবস্থা
এই bundle কেবল প্রস্তুত করা হয়েছে। GitHub push, Supabase setup, Vercel deploy, live login ও Vibe96 upload এখানে সম্পন্ন হয়নি।
