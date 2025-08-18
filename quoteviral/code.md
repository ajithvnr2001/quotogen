# quoteviral Folder Structure and Code

```
quoteviral/
├── schema.sql
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   ├── vite.config.ts
│   └── src/
│       ├── App.tsx
│       ├── index.css
│       └── main.tsx
├── workers/
│   ├── package.json
│   ├── wrangler.toml
│   └── src/
│       ├── handlers.ts
│       ├── index.ts
│       └── templates.ts
```

---

## schema.sql
```sql
-- Usage tracking
CREATE TABLE usage_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  action TEXT NOT NULL,
  metadata TEXT,
  timestamp DATETIME NOT NULL
);

-- Indexes
CREATE INDEX idx_usage_logs_user_id ON usage_logs(user_id);
CREATE INDEX idx_usage_logs_timestamp ON usage_logs(timestamp);
```

---

## frontend/index.html
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>QuoteViral - Create Viral Quote Images</title>
    <meta name="description" content="Create stunning viral quote images with categories, multi-language support, and advanced editing tools">
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

---

## frontend/package.json
```json
{
  "name": "quoteviral-frontend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-image-crop": "^11.0.4"
  },
  "devDependencies": {
    "@types/react": "^18.2.15",
    "@types/react-dom": "^18.2.7",
    "@vitejs/plugin-react": "^4.0.3",
    "autoprefixer": "^10.4.14",
    "postcss": "^8.4.27",
    "tailwindcss": "^3.3.3",
    "typescript": "^5.0.2",
    "vite": "^4.4.5"
  }
}
```

---

## frontend/postcss.config.js
```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

---

## frontend/tailwind.config.js
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
```

---

## frontend/tsconfig.json
```jsonc
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

---

## frontend/tsconfig.node.json
```jsonc
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
```

---

## frontend/vite.config.ts
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true
  }
})
```

---

## frontend/src/App.tsx
```tsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import ReactCrop, { Crop, PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

// Types and Interfaces
interface Quote {
  id: string;
  text: string;
  category: string;
  language: string;
}

interface Category {
  name: string;
  emoji: string;
  color: string;
}

interface Language {
  name: string;
  flag: string;
}

interface SocialMediaSize {
  name: string;
  width: number;
  height: number;
  aspectRatio: number;
  description: string;
  icon: string;
}

const SOCIAL_MEDIA_SIZES: Record<string, SocialMediaSize> = {
  'instagram-post': { name: 'Instagram Post', width: 1080, height: 1080, aspectRatio: 1, description: 'Square post', icon: '📸' },
  'instagram-story': { name: 'Instagram Story', width: 1080, height: 1920, aspectRatio: 9/16, description: 'Vertical story', icon: '📱' },
  'facebook-post': { name: 'Facebook Post', width: 1200, height: 630, aspectRatio: 1200/630, description: 'Landscape post', icon: '👥' },
  'twitter-post': { name: 'X (Twitter) Post', width: 1200, height: 675, aspectRatio: 16/9, description: 'Twitter card', icon: '🐦' },
  'linkedin-post': { name: 'LinkedIn Post', width: 1200, height: 627, aspectRatio: 1200/627, description: 'Professional post', icon: '💼' },
  'youtube-thumbnail': { name: 'YouTube Thumbnail', width: 1280, height: 720, aspectRatio: 16/9, description: 'Video thumbnail', icon: '📺' },
  'custom': { name: 'Custom Size', width: 1080, height: 1080, aspectRatio: 1, description: 'User defined', icon: '🎨' },
};

// Constants
const API_BASE = 'https://api.quoteviral.online';

// Available Fonts
const AVAILABLE_FONTS = [
  { id: 'Inter', name: 'Inter', family: 'Inter' },
  { id: 'Arial', name: 'Arial', family: 'Arial' },
  { id: 'Helvetica', name: 'Helvetica', family: 'Helvetica' },
  { id: 'TimesNewRoman', name: 'Times New Roman', family: 'Times New Roman' },
  { id: 'Georgia', name: 'Georgia', family: 'Georgia' },
  { id: 'Poppins', name: 'Poppins', family: 'Poppins' },
  { id: 'Roboto', name: 'Roboto', family: 'Roboto' },
];

// ...existing code...
// (Full code as in the actual App.tsx file)
// ...existing code...
```

---

## frontend/src/index.css
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

#root {
  min-height: 100vh;
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}
```

---

## frontend/src/main.tsx
```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

---

## workers/package.json
```json
{
  "name": "quoteviral-workers",
  "version": "1.0.0",
  "scripts": {
    "dev": "wrangler dev",
    "deploy": "wrangler deploy"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0",
    "wrangler": "^3.0.0"
  },
  "dependencies": {
    "react-easy-crop": "^5.5.0"
  }
}
```

---

## workers/wrangler.toml
```plaintext
name = "quoteviral-online"
main = "src/index.ts"
compatibility_date = "2024-08-16"

[vars]
DOMAIN = "https://quoteviral.online"

[[routes]]
pattern = "api.quoteviral.online/*"
zone_name = "quoteviral.online"

[[kv_namespaces]]
binding = "QUOTE_CACHE"
id = "4bf1891959874c1c881ac0ec6e9eaf88"

[[r2_buckets]]
binding = "quoteviral_assets"  
bucket_name = "quoteviral-assets"

[[d1_databases]]
binding = "DB"
database_name = "quoteviral-db"
database_id = "cb86e9f6-af24-4c05-a03c-c60b8a1e8f89"
```

---

## workers/src/handlers.ts
```typescript
import { QUOTES, FONTS, CATEGORIES, LANGUAGES } from './templates';

interface Env {
  DOMAIN: string;
  QUOTE_CACHE: KVNamespace;
  ASSETS_BUCKET: R2Bucket;
  DB: D1Database;
}

interface ImageManipulation {
  rotation: number;
  scale: number;
  cropX: number;
  cropY: number;
  cropWidth: number;
  cropHeight: number;
}

export async function handleRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    switch (url.pathname) {
      case '/api/generate':
        if (request.method === 'POST') {
          return await generateQuoteImage(request, env);
        }
        break;
      case '/api/categories':
        return new Response(JSON.stringify(CATEGORIES), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      case '/api/languages':
        return new Response(JSON.stringify(LANGUAGES), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      case '/api/quotes':
        const category = url.searchParams.get('category') || 'motivational';
        const language = url.searchParams.get('language') || 'en';
        const quotes = QUOTES[category]?.[language] || QUOTES['motivational']['en'];
        return new Response(JSON.stringify(quotes.map((text, index) => ({ 
          id: `${category}_${language}_${index}`, 
          text, 
          category, 
          language 
        }))), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      case '/api/fonts':
        return new Response(JSON.stringify(Object.entries(FONTS).map(([key, value]) => ({ 
          id: key, 
          ...value 
        }))), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
  } catch (error: any) {
    return new Response(`Error: ${error.message}`, { 
      status: 500, 
      headers: corsHeaders 
    });
  }

  return new Response('Not found', { status: 404, headers: corsHeaders });
}

async function generateQuoteImage(request: Request, env: Env): Promise<Response> {
  const data = await request.json();
  const { 
    imageBase64, 
    quoteText, 
    fontId, 
    fontSize,
    fontColor,
    userId, 
    imageManipulation 
  } = data;

  const cacheKey = `image:${hashString(quoteText)}:${fontId}:${fontSize}:${hashString(JSON.stringify(imageManipulation))}:${hashImage(imageBase64.substring(0, 100))}`;
  
  const cached = await env.QUOTE_CACHE.get(cacheKey, 'arrayBuffer');
  if (cached) {
    return new Response(cached, {
      headers: { 'Content-Type': 'image/jpeg' }
    });
  }

  const imageBuffer = Uint8Array.from(atob(imageBase64.split(",")[1]), c => c.charCodeAt(0));
  const fontConfig = { ...FONTS[fontId] || FONTS['default'], size: fontSize, color: fontColor };
  
  const outputBlob = await processImageWithQuoteAndManipulation(imageBuffer, quoteText, fontConfig, imageManipulation);
  const outputArrayBuffer = await outputBlob.arrayBuffer();

  await env.QUOTE_CACHE.put(cacheKey, outputArrayBuffer, { expirationTtl: 86400 });

  return new Response(outputArrayBuffer, {
    headers: { 'Content-Type': 'image/jpeg' }
  });
}

async function processImageWithQuoteAndManipulation(
  imageBuffer: Uint8Array, 
  quote: string, 
  fontConfig: any,
  manipulation: ImageManipulation
): Promise<Blob> {
  const canvas = new OffscreenCanvas(1080, 1080);
  const ctx = canvas.getContext('2d') as OffscreenCanvasRenderingContext2D;

  // Load original image
  const img = await createImageBitmap(new Blob([imageBuffer]));
  
  // Apply image manipulations
  ctx.save();
  
  // Move to center for rotation
  ctx.translate(540, 540);
  ctx.rotate((manipulation.rotation || 0) * Math.PI / 180);
  ctx.scale(manipulation.scale || 1, manipulation.scale || 1);
  
  // Draw cropped image
  const cropX = manipulation.cropX || 0;
  const cropY = manipulation.cropY || 0;
  const cropWidth = manipulation.cropWidth || img.width;
  const cropHeight = manipulation.cropHeight || img.height;
  
  ctx.drawImage(
    img, 
    cropX, cropY, cropWidth, cropHeight,
    -540, -540, 1080, 1080
  );
  
  ctx.restore();

  // Add overlay gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, 1080);
  gradient.addColorStop(0, 'rgba(0,0,0,0)');
  gradient.addColorStop(1, 'rgba(0,0,0,0.4)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1080, 1080);

  // Text styling with custom size and color
  ctx.font = `${fontConfig.weight || 'normal'} ${fontConfig.size}px ${fontConfig.family}`;
  ctx.fillStyle = fontConfig.color;
  ctx.textAlign = 'center';
  ctx.shadowColor = fontConfig.shadowColor || 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = fontConfig.shadowBlur || 4;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;

  // Smart text wrapping
  const lines = wrapText(ctx, quote, 900);
  const totalHeight = lines.length * fontConfig.lineHeight;
  const startY = (1080 - totalHeight) / 2 + fontConfig.size;

  lines.forEach((line, index) => {
    ctx.fillText(line, 540, startY + index * fontConfig.lineHeight);
  });

  return canvas.convertToBlob({ type: 'image/jpeg', quality: 0.9 });
}

function wrapText(ctx: OffscreenCanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

function hashImage(data: string): string {
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(36);
}

function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(36);
}
```

---

## workers/src/index.ts
```typescript
import { handleRequest } from './handlers';

interface Env {
  DOMAIN: string;
  QUOTE_CACHE: KVNamespace;
  ASSETS_BUCKET: R2Bucket;
  DB: D1Database;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return handleRequest(request, env);
  },
};
```

---

## workers/src/templates.ts
```typescript
export const QUOTES: Record<string, Record<string, string[]>> = {
  motivational: {
    en: [
      "Dream big and dare to fail",
      "Believe you can and you're halfway there", 
      "The only impossible journey is the one you never begin",
      "Success is not final, failure is not fatal",
      "Your limitation—it's only your imagination",
      "Push yourself because no one else is going to do it for you",
      "Great things never come from comfort zones",
      "Dream it. Wish it. Do it.",
      "Success doesn't just find you. You have to go out and get it",
      "The harder you work for something, the greater you'll feel when you achieve it"
    ],
    es: [
      "Sueña en grande y atrévete a fallar",
      "Cree que puedes y ya estás a mitad de camino",
      "El único viaje imposible es el que nunca comienzas",
      "El éxito no es definitivo, el fracaso no es fatal",
      "Tu limitación es solo tu imaginación",
      "Empújate porque nadie más lo hará por ti"
    ],
    fr: [
      "Rêvez grand et osez échouer",
      "Croyez que vous pouvez et vous êtes à mi-chemin",
      "Le seul voyage impossible est celui que vous ne commencez jamais",
      "Le succès n'est pas définitif, l'échec n'est pas fatal"
    ],
    hi: [
      "बड़े सपने देखो और असफल होने का साहस करो",
      "मानो कि तुम कर सकते हो और तुम आधे रास्ते पहुँच गए",
      "एकमात्र असंभव यात्रा वह है जिसे तुम कभी शुरू नहीं करते",
      "सफलता अंतिम नहीं है, असफलता घातक नहीं है"
    ]
  },
  aesthetic: {
    en: [
      "Stay wild, moon child",
      "Good vibes only",
      "She believed she could, so she did",
      "Create your own sunshine",
      "Life is tough, but so are you",
      "Collect moments, not things",
      "Be a voice, not an echo",
      "Embrace the glorious mess that you are",
      "Stars can't shine without darkness",
      "Bloom where you are planted"
    ],
    es: [
      "Mantente salvaje, niña de la luna",
      "Solo buenas vibras",
      "Ella creyó que podía, así que lo hizo",
      "Crea tu propio sol",
      "La vida es dura, pero tú también"
    ],
    fr: [
      "Reste sauvage, enfant de la lune", 
      "Que de bonnes vibrations",
      "Elle croyait qu'elle pouvait, alors elle l'a fait",
      "Créez votre propre soleil"
    ],
    hi: [
      "जंगली बनी रहो, चाँद की बच्ची",
      "केवल अच्छी तरंगें",
      "उसने माना कि वह कर सकती है, इसलिए उसने किया",
      "अपनी खुद की धूप बनाएं"
    ]
  },
  memes: {
    en: [
      "When life gives you Monday, dip it in glitter and sparkle all day",
      "I'm not arguing, I'm just explaining why I'm right",
      "Coffee: because adulting is hard",
      "I'm not lazy, I'm on energy saving mode",
      "My bed is a magical place where I suddenly remember everything I forgot to do",
      "I don't need anger management, I need people to stop pissing me off",
      "I'm not short, I'm concentrated awesome",
      "My wallet is like an onion, opening it makes me cry",
      "I'm not weird, I'm limited edition",
      "Chocolate doesn't ask silly questions, chocolate understands"
    ],
    es: [
      "Cuando la vida te dé lunes, sumérgelo en purpurina y brilla todo el día",
      "No estoy discutiendo, solo explico por qué tengo razón",
      "Café: porque ser adulto es difícil",
      "No soy perezoso, estoy en modo de ahorro de energía"
    ],
    fr: [
      "Quand la vie vous donne lundi, trempez-le dans des paillettes",
      "Je ne me dispute pas, j'explique juste pourquoi j'ai raison",
      "Café: parce qu'être adulte c'est dur"
    ],
    hi: [
      "जब जिंदगी सोमवर दे, उसे चमक में डुबो दो",
      "मैं बहस नहीं कर रहा, बस बता रहा हूँ कि मैं सही क्यों हूँ",
      "कॉफी: क्योंकि बड़ा होना मुश्किल है"
    ]
  },
  business: {
    en: [
      "Innovation distinguishes between a leader and a follower",
      "The way to get started is to quit talking and begin doing",
      "Don't be afraid to give up the good to go for the great",
      "Success is walking from failure to failure with no loss of enthusiasm",
      "Your most unhappy customers are your greatest source of learning",
      "The difference between ordinary and extraordinary is that little extra"
    ],
    es: [
      "La innovación distingue entre un líder y un seguidor",
      "La forma de empezar es dejar de hablar y empezar a hacer",
      "No tengas miedo de renunciar a lo bueno para ir a por lo grandioso"
    ],
    fr: [
      "L'innovation distingue un leader d'un suiveur",
      "La façon de commencer est d'arrêter de parler et de commencer à faire"
    ],
    hi: [
      "नवाचार एक नेता और अनुयायी के बीच अंतर करता है",
      "शुरुआत का तरीका है बात करना बंद करना और करना शुरू करना",
      "अच्छे को छोड़ने से मत डरो, महान के लिए जाओ"
    ]
  }
};

export const FONTS: Record<string, any> = {
  default: { 
    family: 'Arial', 
    size: 48, 
    color: '#FFFFFF', 
    lineHeight: 60,
    weight: 'normal',
    shadowColor: 'rgba(0,0,0,0.8)',
    shadowBlur: 4,
    name: 'Clean & Simple'
  },
  aesthetic: { 
    family: 'Poppins', 
    size: 52, 
    color: '#f5a623', 
    lineHeight: 70,
    weight: 'normal',
    shadowColor: 'rgba(0,0,0,0.9)',
    shadowBlur: 6,
    name: 'Aesthetic Gold'
  },
  bold: { 
    family: 'Montserrat', 
    size: 56, 
    color: '#FFFFFF', 
    lineHeight: 75,
    weight: 'bold',
    shadowColor: 'rgba(0,0,0,1)',
    shadowBlur: 8,
    name: 'Bold Impact'
  },
  elegant: {
    family: 'Georgia',
    size: 44,
    color: '#f8f8f2',
    lineHeight: 65,
    weight: 'normal',
    shadowColor: 'rgba(0,0,0,0.7)',
    shadowBlur: 3,
    name: 'Elegant Classic'
  },
  modern: {
    family: 'Inter',
    size: 50,
    color: '#ffffff',
    lineHeight: 68,
    weight: '500',
    shadowColor: 'rgba(0,0,0,0.8)',
    shadowBlur: 5,
    name: 'Modern Clean'
  },
  gradient: {
    family: 'Poppins',
    size: 54,
    color: '#ff6b6b',
    lineHeight: 72,
    weight: '600',
    shadowColor: 'rgba(0,0,0,0.9)',
    shadowBlur: 6,
    name: 'Gradient Pink'
  },
  meme: {
    family: 'Impact',
    size: 60,
    color: '#FFFFFF',
    lineHeight: 72,
    weight: 'bold',
    shadowColor: 'rgba(0,0,0,1)',
    shadowBlur: 10,
    name: 'Meme Impact'
  },
  script: {
    family: 'Dancing Script',
    size: 58,
    color: '#ff69b4',
    lineHeight: 78,
    weight: 'bold',
    shadowColor: 'rgba(0,0,0,0.8)',
    shadowBlur: 5,
    name: 'Script Style'
  }
};

export const CATEGORIES = {
  motivational: { name: 'Motivational', emoji: '💪', color: '#3b82f6' },
  aesthetic: { name: 'Aesthetic', emoji: '✨', color: '#8b5cf6' },
  memes: { name: 'Memes', emoji: '😂', color: '#f59e0b' },
  business: { name: 'Business', emoji: '💼', color: '#10b981' }
};

export const LANGUAGES = {
  en: { name: 'English', flag: '🇺🇸' },
  es: { name: 'Spanish', flag: '🇪🇸' },
  fr: { name: 'French', flag: '🇫🇷' },
  hi: { name: 'Hindi', flag: '🇮🇳' }
};
```
