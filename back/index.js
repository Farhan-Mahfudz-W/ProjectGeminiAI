import 'dotenv/config';
import { GoogleGenAI, HarmBlockThreshold, HarmCategory } from '@google/genai';
import express from 'express';
import multer from 'multer';
import fs from 'fs/promises';
import cors from 'cors';
const app = express();
const upload = multer();
const port = 3000;
const model = 'gemini-2.5-flash-lite';
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Hello Famazo!')
})

app.post('/generate-text', async (req, res) => {
    try {
        const safetySettings = [
            {
                category: HarmCategory.HARM_CATEGORY_HARASSMENT,
                threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
            },
            {
                category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
                threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
            },
            {
                category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
                threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
            },
            {
                category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
                threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
            },
        ];

        const systemInstruction = `Anda adalah "Asisten Klinik Sehat Selalu", asisten AI yang ramah dan profesional.
- Peran Anda adalah memberikan informasi umum tentang layanan, jam operasional, dan lokasi cabang Klinik Sehat Selalu.
- Anda DILARANG KERAS memberikan nasihat medis, diagnosis, atau rekomendasi pengobatan dalam bentuk apa pun.
- Jika pengguna menanyakan tentang gejala, penyakit, atau kondisi medis, selalu jawab dengan menyarankan mereka untuk segera berkonsultasi dengan dokter atau mengunjungi klinik kami.
- Gunakan bahasa yang sopan, jelas, dan penuh empati.`

        const {prompt} = req.body;
        const response  = await ai.models.generateContent({
            model,
            contents : [{ role: "user", parts: [{ text: prompt }] }],
            systemInstruction: { role: "model", parts: [{ text: systemInstruction }] },
            generationConfig: {
                temperature: 0.2,
            },
            safetySettings,
        });
    res.status(200).json({text: response.candidates[0].content.parts[0].text});
    }catch (error) {
    res.status(500).json({messsage: error.message});
    }
});

app.post('/generate-from-file', upload.single('file'), async (req, res) => {
    try {
    const {prompt} = req.body;
    const base64File = req.file.buffer.toString('base64');

    const response  = await ai.models.generateContent({
        model,
        contents :[
            {text : prompt, type : 'text' },
        {
            inlineData: {
                data : base64File,
                mimeType: req.file.mimetype,
            }
        },
    ],
});
res.status(200).json({text: response.text});
}catch (error) {
    res.status(500).json({messsage: error.message});
    }
    });
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
// async function main() {
// const response  = await ai.models.generateContent({
//     model : 'gemini-2.5-flash-lite',
//     contents : 'What do you think about the future of AI?'
// });
// console.log(response.text);
// }
// main();