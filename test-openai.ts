import OpenAI from 'openai';
console.log("Keys in openai:", Object.keys(new OpenAI({ apiKey: 'test' })));
console.log("Keys in openai.chat:", Object.keys(new OpenAI({ apiKey: 'test' }).chat));
console.log("Keys in openai.chat.completions:", Object.keys(new OpenAI({ apiKey: 'test' }).chat.completions));
