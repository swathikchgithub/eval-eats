import OpenAI from 'openai';
console.log("Keys in openai.beta:", Object.keys(new OpenAI({ apiKey: 'test' }).beta));
