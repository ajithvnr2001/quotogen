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
