import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig, loadEnv, type HtmlTagDescriptor } from 'vite';

function buildSupabaseHeadTags(rawUrl?: string, rawAnonKey?: string): HtmlTagDescriptor[] {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed.startsWith('https://')) return [];
  let origin: string;
  try {
    origin = new URL(trimmed).origin;
  } catch {
    return [];
  }
  const basePath = `${origin}/storage/v1/object/public/campus-media/institutional`;
  const tags: HtmlTagDescriptor[] = [
    {
      tag: 'link',
      attrs: { rel: 'preconnect', href: origin, crossorigin: '' },
      injectTo: 'head',
    },
    {
      tag: 'link',
      attrs: {
        rel: 'preload',
        as: 'image',
        type: 'image/webp',
        fetchpriority: 'high',
        imagesrcset: `${basePath}/campus-hero-yaounde-640.webp 640w, ${basePath}/campus-hero-yaounde-768.webp 768w, ${basePath}/campus-hero-yaounde-1024.webp 1024w, ${basePath}/campus-hero-yaounde.webp 1376w`,
        imagesizes: '100vw',
        href: `${basePath}/campus-hero-yaounde.webp`,
      },
      injectTo: 'head',
    },
  ];
  const anonKey = (rawAnonKey || '').trim();
  if (anonKey) {
    tags.push({
      tag: 'link',
      attrs: {
        rel: 'preload',
        as: 'fetch',
        crossorigin: 'anonymous',
        href: `${origin}/rest/v1/rpc/get_public_site_data?apikey=${encodeURIComponent(anonKey)}`,
      },
      injectTo: 'head',
    });
  }
  return tags;
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const supabaseUrl = env.VITE_SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'uly-supabase-preload',
        transformIndexHtml() {
          return buildSupabaseHeadTags(supabaseUrl, supabaseAnonKey);
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'vendor-react',
                test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority: 30,
              },
              {
                name: 'vendor-router',
                test: /node_modules[\\/]react-router/,
                priority: 25,
              },
              {
                name: 'vendor-supabase',
                test: /node_modules[\\/]@supabase[\\/]/,
                priority: 20,
              },
            ],
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
