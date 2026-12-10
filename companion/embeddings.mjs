import { embedMany } from 'ai';
import { google } from '@ai-sdk/google';
if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY || !process.env.EMBEDDING_MODEL) throw Error('Configure a local provider key and embedding model first');
const values=['refund','money back','hotel booking'];
const {embeddings}=await embedMany({model:google.embeddingModel(process.env.EMBEDDING_MODEL),values});
console.log(embeddings.map((v,i)=>({text:values[i],dimension:v.length,sample:v.slice(0,4)})));
