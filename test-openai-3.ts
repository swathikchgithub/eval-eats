import OpenAI from 'openai';
console.log(typeof new OpenAI({ apiKey: 'test' }).chat.completions.parse);
