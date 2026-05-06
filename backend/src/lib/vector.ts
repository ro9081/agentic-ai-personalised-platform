import { Pinecone } from '@pinecone-database/pinecone';
import { GoogleGenerativeAI } from '@google/generative-ai';

const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY || ''
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const embeddingModel = genAI.getGenerativeModel({ model: "embedding-001" });

export async function upsertText(id: string, text: string) {
  if (!process.env.PINECONE_API_KEY || !process.env.GEMINI_API_KEY) return;

  try {
    const result = await embeddingModel.embedContent(text);
    const embedding = result.embedding.values;

    const index = pc.index('agentic-learn'); // Assuming index name
    await index.upsert([
      {
        id,
        values: embedding,
        metadata: { text }
      }
    ]);
    console.log(`Upserted ${id} to Pinecone`);
  } catch (err) {
    console.error('Pinecone upsert failed. Make sure index "agentic-learn" exists with 768 dimensions.', err);
  }
}

export async function queryContext(query: string) {
  if (!process.env.PINECONE_API_KEY || !process.env.GEMINI_API_KEY) return '';

  try {
    const result = await embeddingModel.embedContent(query);
    const embedding = result.embedding.values;

    const index = pc.index('agentic-learn');
    const queryResponse = await index.query({
      vector: embedding,
      topK: 3,
      includeMetadata: true
    });

    return queryResponse.matches.map(m => m.metadata?.text).join('\n---\n');
  } catch (err) {
    console.warn('Pinecone query failed, proceeding without context.');
    return '';
  }
}
