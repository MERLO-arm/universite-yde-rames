# Université Lumière de Yaoundé — Portail institutionnel & CMS

Portail web institutionnel bilingue (FR/EN) et espace d'administration CMS de l'**Université Lumière de Yaoundé**, migré en architecture de production sur **Supabase** (PostgreSQL + RLS + Auth + Storage + Edge Functions + pg_cron) et **Cloudflare Pages**.

## Architecture

- **Frontend** : React 19, Vite 8 (Rolldown), TypeScript, Tailwind CSS v4, React Router v7, Motion (`reducedMotion="user"`).
- **Couche d'accès CMS (`src/services/api.ts`)** : conserve les signatures asynchrones de `cmsApi` et s'appuie sur Supabase Postgres, Supabase Auth, Supabase Storage (`campus-media`) et l'Edge Function `submit-message`.
- **Sécurité côté base (`supabase/migrations/`)** :
  - `0001_schema_and_rls.sql` : schéma relationnel normalisé (10 tables + `tenants`, `profiles`, `audit_log`), Row Level Security (RLS) activée sur toutes les tables, helpers `is_staff()` / `is_admin()`.
  - `0002_cron_and_storage.sql` : bucket Storage public `campus-media` (JPEG/PNG/WebP uniquement, 5 Mo max, écriture staff uniquement) et job `pg_cron` `publish_due_publications()` toutes les 5 minutes.
  - `0003_hardening.sql` :
    - Trigger `handle_new_auth_user()` sur `auth.users` créant automatiquement le profil avec rôle `editor` par défaut (jamais lu depuis `user_metadata`).
    - Garde `guard_profile_role_change()` en `SECURITY INVOKER` (autorise `postgres` / `service_role` / `supabase_admin` pour la promotion initiale en SQL, tout en bloquant l'auto-promotion via API).
    - Révocation de `EXECUTE` sur `publish_due_publications()` pour `PUBLIC`, `anon` et `authenticated`.
    - Suppression de la policy de listing public du bucket `campus-media`.
    - Restriction de la lecture de `media_assets` au staff uniquement (évite d'exposer `uploaded_by`).
    - Extension de `audit_log` aux tables `profiles`, `faculties`, `programs` et `page_sections`.
    - Fenêtre de dates des alertes évaluée sur le fuseau `Africa/Douala`.
    - Contraintes SQL `CHECK` sur les champs URL (`https://` ou chemin relatif `/...` uniquement, blocage de `javascript:`, `data:`, `//`).
- **Formulaires publics anti-spam (`supabase/functions/submit-message/index.ts`)** :
  - Validation stricte Zod, champ honeypot invisible, vérification Cloudflare Turnstile (`siteverify`), limitation de débit par hachage SHA-256 salé d'IP (5 requêtes / 15 min), insertion via `SUPABASE_SERVICE_ROLE_KEY`, et notification e-mail via **Resend** (principal) ou **SMTP** (secours).

> **Portée mono-tenant** : la table `tenants` et la colonne `tenant_id` sont préparatoires uniquement. Les clés primaires sont globales (`text`) et les policies RLS n'isolent pas plusieurs établissements sur une même base. Ne déployez pas plusieurs universités sur une seule instance sans migrer vers des clés composites `(tenant_id, id)` et des prédicats `tenant_id` dans chaque policy.

---

## Variables d'environnement

Copiez `.env.example` vers `.env.local` pour le développement local.

### Frontend (`VITE_*` — clés publiques uniquement)
| Variable | Rôle |
| --- | --- |
| `VITE_SUPABASE_URL` | URL du projet Supabase (`https://<ref>.supabase.co`) |
| `VITE_SUPABASE_ANON_KEY` | Clé publique `anon` Supabase (jamais `service_role`) |
| `VITE_SITE_URL` | Origine publique canonique (`https://www.universite.cm`) utilisée pour `sitemap.xml`, `robots.txt`, `canonical`, `hreflang` et `og:image` |
| `VITE_TURNSTILE_SITE_KEY` | Clé publique Cloudflare Turnstile affichée sur `/contact` et `/admissions` |
| `VITE_DEMO_MODE` | Optionnel (`true` uniquement pour prévisualisation locale sans Supabase). **Doit être `false` ou absent en production.** |

### Edge Function `submit-message` (secrets Supabase uniquement)
Configurer via `supabase secrets set ...` (jamais dans le bundle frontend) :
- `TURNSTILE_SECRET_KEY`
- `IP_HASH_SALT` (chaîne aléatoire ≥ 32 octets)
- `ALLOWED_ORIGIN` (origines autorisées séparées par des virgules, ex. `https://www.universite.cm`)
- `NOTIFY_EMAIL_TO` (boîte de réception officielle des admissions/contact)
- `NOTIFY_EMAIL_FROM` (expéditeur vérifié sur votre domaine)
- `RESEND_API_KEY` (fournisseur principal) et/ou `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` (fournisseur de secours)

---

## Installation & déploiement Supabase

### 1. Prérequis locaux
- Node.js 22 (voir `.nvmrc`)
- Supabase CLI + Docker (pour l'environnement local et la suite RLS)

### 2. Appliquer les migrations, le seed et les tests RLS

```bash
# Démarrage local Supabase
supabase start

# Application des migrations 0001 -> 0003 et du seed initial
supabase db reset

# Exécution de la suite d'assertions RLS (14 tests en transaction rollbackée)
psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls.sql
```

Pour un projet distant :
```bash
supabase link --project-ref <PROJECT_REF>
supabase db push
# Importer le jeu de données initial (optionnel si base vierge)
psql "$PRODUCTION_DB_URL" -v ON_ERROR_STOP=1 -f supabase/seed.sql
# Téléverser les 6 visuels WebP institutionnels dans campus-media et écrire leurs URLs https://
SUPABASE_URL="https://<PROJECT_REF>.supabase.co" SUPABASE_SERVICE_ROLE_KEY="..." npm run seed:media
```

### 3. Déployer l'Edge Function `submit-message`

```bash
supabase secrets set \
  TURNSTILE_SECRET_KEY="..." \
  IP_HASH_SALT="$(openssl rand -hex 32)" \
  ALLOWED_ORIGIN="https://votre-domaine.cm" \
  NOTIFY_EMAIL_TO="admissions@votre-domaine.cm" \
  NOTIFY_EMAIL_FROM="portail@votre-domaine.cm" \
  RESEND_API_KEY="re_..."

supabase functions deploy submit-message --no-verify-jwt
```

> `--no-verify-jwt` est requis car la fonction reçoit les soumissions des visiteurs anonymes ; la protection repose sur Turnstile, honeypot, CORS strict, Zod et rate-limiting IP.

---

## Création du premier administrateur & sécurité Auth

1. Dans le tableau de bord **Supabase > Authentication > Providers > Email** :
   - Désactivez les inscriptions publiques (**Disable Signups**) afin que seuls les membres invités puissent créer un compte.
   - Activez **MFA (TOTP)** dans Authentication > Multi-Factor Authentication.
   - Activez la protection **Captcha (Cloudflare Turnstile)** sur les endpoints Auth.
2. Invitez le premier administrateur depuis **Authentication > Users > Invite user**.
   - Le trigger `handle_new_auth_user()` crée automatiquement sa ligne dans `public.profiles` avec le rôle par défaut `editor`.
3. Promouvez cet utilisateur au rôle `admin` depuis l'éditeur SQL Supabase (qui s'exécute en tant que `postgres`, autorisé par `guard_profile_role_change`) :

```sql
update public.profiles
set role = 'admin', full_name = 'Nom du Recteur / DSI'
where id = (select id from auth.users where email = 'admin@votre-domaine.cm');
```

4. Les utilisateurs suivants invités reçoivent automatiquement le rôle `editor` et peuvent être promus ou révoqués uniquement par un `admin` existant (toute modification est enregistrée dans `public.audit_log`).

---

## Configuration e-mail (Resend SPF/DKIM ou SMTP)

- **Resend (recommandé)** : ajoutez votre domaine dans Resend, publiez les enregistrements DNS **SPF**, **DKIM** et **DMARC** requis, puis renseignez `RESEND_API_KEY` et `NOTIFY_EMAIL_FROM` sur ce domaine vérifié.
- **SMTP (secours)** : si `RESEND_API_KEY` n'est pas défini ou renvoie une erreur, `submit-message` tente automatiquement un envoi SMTP via `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` et `SMTP_PASS`.
- Si aucun transport n'est configuré, la demande est tout de même enregistrée en base (`contact_messages`) afin qu'aucune candidature ne soit perdue.

---

## Développement local & vérifications

```bash
npm ci
npm run lint                  # TypeScript strict (tsc --noEmit)
node scripts/test-mappers.mjs # Tests unitaires des mappers et de la visibilité
npm run build                 # Vite build + génération dist/sitemap.xml & dist/robots.txt
```

---

## Sauvegarde et restauration PostgreSQL

```bash
# Sauvegarde logique complète (schéma public)
pg_dump "$PRODUCTION_DB_URL" --schema=public --format=custom --file="backup_$(date +%Y%m%d).dump"

# Restauration dans une base cible
pg_restore --clean --if-exists --dbname="$TARGET_DB_URL" backup_YYYYMMDD.dump
```

Activez également les sauvegardes quotidiennes automatiques (et PITR si disponible) dans **Supabase > Database > Backups**.

---

## Notes opérationnelles (données personnelles & SEO SPA)

- **Publications de type « Résultats / Admissions »** : évitez d'exposer publiquement des données personnelles complètes (nom complet + date de naissance + coordonnées). Privilégiez la publication par **numéro de matricule / code candidat** uniquement afin de limiter l'exposition de données personnelles.
- **SEO d'une SPA Vite** : `npm run build` génère `dist/sitemap.xml` (avec `hreflang="fr"`, `"en"`, `"x-default"`) et `dist/robots.txt`, tandis que `usePageSEO` met à jour dynamiquement `<title>`, `description`, `canonical`, Open Graph absolu et JSON-LD `CollegeOrUniversity`. Pour les robots sociaux ne exécutant pas JavaScript (WhatsApp, Facebook, X/Twitter), seul le HTML statique de `index.html` est lu : si des aperçus sociaux dynamiques par article/formation deviennent prioritaires, ajoutez une couche SSR/prerender (ex. Worker Cloudflare ou Astro/Next.js).

---

## Checklist de mise en ligne (Go-Live)

- [ ] Migrations `0001`, `0002`, `0003` appliquées et `supabase/tests/rls.sql` exécuté sans erreur.
- [ ] `VITE_DEMO_MODE` absent ou défini à `false` dans Cloudflare Pages.
- [ ] Désactiver le bandeau de démonstration : dans `/admin/parametres`, décocher **Mode démonstration** (ou exécuter `UPDATE public.site_settings SET is_demo = false WHERE id = 'default';`).
- [ ] Supprimer tout compte de test dans Supabase Auth et vérifier qu'au moins un compte `admin` dispose de la MFA TOTP activée.
- [ ] Vérifier `ALLOWED_ORIGIN`, `VITE_SITE_URL`, `TURNSTILE_SECRET_KEY`, `IP_HASH_SALT`, `NOTIFY_EMAIL_TO` et la délivrabilité e-mail (SPF/DKIM).
- [ ] Tester le rechargement direct (F5) sur `/formations`, `/actualites/<slug>` et `/admin` (fallback SPA `_redirects`).
- [ ] Vérifier les en-têtes HTTP (`Content-Security-Policy`, `X-Content-Type-Options`, `Strict-Transport-Security`, `X-Frame-Options`) sur l'URL Cloudflare Pages déployée.
