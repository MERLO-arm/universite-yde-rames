# Université Lumière de Yaoundé — Portail Institutionnel & CMS

Portail universitaire bilingue (FR/EN) complet accompagné de son espace d'administration intégré (`/admin`), inspiré par la rigueur éditoriale des grandes universités internationales.

## Architecture actuelle (Phase 1 — Démo interactive)

- **Stack** : React 19, Vite, TypeScript, Tailwind CSS v4, React Router, Motion.
- **Source centrale de données** : `src/data/content.ts` (contenu 100 % bilingue `{ fr, en }`, zéro donnée en dur dans les composants).
- **Couche d'accès abstraite** : `src/services/api.ts` (`cmsApi`) persistée en `localStorage` pour la démonstration, avec méthodes asynchrones prêtes à être branchées sur Supabase sans modifier les composants UI.
- **Performance & SEO** : Code-splitting (`React.lazy` + `Suspense`), images en `loading="lazy"`, méta-données Open Graph dynamiques par page (`src/hooks/usePageSEO.ts`), `public/sitemap.xml` et `public/robots.txt`.

## Accès à l'espace d'administration (`/admin`)

Deux comptes de démonstration illustrent le contrôle d'accès par rôle (RBAC) :

| Rôle | E-mail | Mot de passe | Droits |
| :--- | :--- | :--- | :--- |
| **Administrateur** | `admin@uly-yaounde.cm` | `admin2026` | Accès total (contenu, publications, alertes, médiathèque, formations, réglages, couleurs CSS, SEO) |
| **Éditeur** | `editeur@uly-yaounde.cm` | `editeur2026` | Édition des pages, publications, alertes, médiathèque et formations (réglages système en lecture seule) |

## Feuille de route Phase 2 — Branchement Production (Supabase)

L'architecture a été conçue pour que la migration vers un backend de production se concentre dans `src/services/api.ts` :

1. **Authentification & RBAC (Supabase Auth)**
   - Remplacer `cmsApi.login` / `logout` / `getStoredSession` par `supabase.auth.signInWithPassword`, `supabase.auth.signOut` et `supabase.auth.onAuthStateChange`.
   - Créer une table `profiles (id uuid references auth.users, full_name text, role text check (role in ('admin', 'editor')))` avec politiques Row Level Security (RLS).

2. **Base de données relationnelle (PostgreSQL / Supabase)**
   - Décomposer `SiteData` en tables normalisées avec colonnes JSONB pour `{ fr, en }` :
     - `site_settings` (identité, palette CSS, coordonnées, SEO)
     - `page_sections` (contenu des pages et `block_order`)
     - `faculties`, `programs`, `governance_members`, `timeline_events`
     - `publications` (avec colonne `template`, `status`, `scheduled_for`, et champ JSONB `template_meta`)
     - `alerts` (avec `severity`, `active`, `show_popup`, `start_date`, `end_date`)
     - `contact_messages` (insertion publique autorisée, lecture réservée aux rôles authentifiés)
   - Activer un cron job (`pg_cron` ou Edge Function) pour basculer automatiquement les publications `scheduled` en `published` à leur date prévue.

3. **Stockage des médias (Supabase Storage)**
   - Remplacer le stockage Data URL dans `AdminMedia.tsx` et `ImageField.tsx` par `supabase.storage.from('campus-media').upload(...)` et enregistrer les métadonnées (`alt_fr`, `alt_en`, `dimensions`, `public_url`) dans une table `media_assets`.
   - Utiliser les transformations d'images Supabase (WebP/AVIF, redimensionnement à la volée).

4. **Notifications & Formulaires (Edge Functions)**
   - Déclencher l'envoi d'e-mails transactionnels (Resend / SMTP institutionnel) lors de la soumission des formulaires `/contact` et `/admissions`.
   - Ajouter un anti-spam (Turnstile / hCaptcha) sur les formulaires publics.

5. **SEO avancé & Rendu**
   - Générer dynamiquement `sitemap.xml` à partir des slugs de `programs` et `publications` publiés.
