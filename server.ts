import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));

// Server-side Gemini initialization
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Endpoint: AI-assisted description for Marketplace C2C listings
app.post('/api/gemini/generate-description', async (req, res) => {
  try {
    const {
      figureName,
      character,
      franchise,
      manufacturer,
      scale,
      itemCondition,
      boxCondition,
      customNotes,
      priceJPY,
    } = req.body;

    if (!figureName) {
      return res.status(400).json({ error: 'El nombre de la figura es requerido.' });
    }

    if (!ai) {
      // Fallback generator when GEMINI_API_KEY is not configured
      const fallbackDesc = `Vendo ${figureName} (${character ? character + ' - ' : ''}${franchise || ''}), fabricada por ${manufacturer || 'Fabricante oficial'}${scale ? ` en escala ${scale}` : ''}.
Estado de la figura: ${itemCondition || 'Excelente estado'}.
Estado de la caja: ${boxCondition || 'Caja original incluida en buen estado'}.
${customNotes ? `Detalles adicionales del vendedor: ${customNotes}\n` : ''}
Pieza 100% auténtica traída de Japón con sello de autenticidad. Conservada en vitrina sellada libre de humo y exposición solar directa. Se envía con embalaje reforzado y plástico de burbujas para máxima protección durante el transporte. ¡Cualquier consulta no dudes en escribirme!`;
      return res.json({ description: fallbackDesc });
    }

    const prompt = `Actúa como un coleccionista experto de figuras de anime y coleccionables japoneses con reputación impecable en comunidades como MyFigureCollection y Yahoo Auctions.
Redacta una descripción atractiva, transparente y profesional para publicar en un marketplace C2C el siguiente artículo:
- Figura: ${figureName}
- Personaje: ${character || 'N/A'}
- Franquicia: ${franchise || 'N/A'}
- Fabricante: ${manufacturer || 'N/A'}
- Escala: ${scale || 'N/A'}
- Condición de la figura: ${itemCondition || 'Usado en excelente estado'}
- Condición de la caja / empaque: ${boxCondition || 'Caja original incluida'}
${priceJPY ? `- Precio solicitado: ¥${priceJPY.toLocaleString()}` : ''}
${customNotes ? `- Notas específicas del vendedor: ${customNotes}` : ''}

Requisitos de la descripción:
1. Tono profesional, transparente y cordial entre coleccionistas.
2. Resaltar autenticidad (sello/sticker oficial de Toei/Kadokawa/etc. o producto original japonés).
3. Detallar el cuidado de preservación (ambiente libre de humo/mascotas, vitrina hermética si aplica).
4. Garantizar embalaje seguro con esquineros y burbuja para envío nacional/internacional.
5. Mantener una longitud concisa (2 a 3 párrafos cortos bien estructurados con viñetas claras si es necesario).
6. Escribir en español neutro.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
    });

    const description = response.text?.trim() || '';
    return res.json({ description });
  } catch (error: any) {
    console.error('Error generating listing description:', error);
    return res.status(500).json({
      error: 'Error al generar la descripción con Gemini.',
      details: error?.message || 'Error desconocido',
    });
  }
});

// Setup Vite middleware in dev or static files in prod
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(port, () => {
    console.log(`> Server ready on http://localhost:${port}`);
  });
}

startServer();
