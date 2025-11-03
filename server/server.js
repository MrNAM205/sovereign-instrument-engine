
const express = require('express');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');

dotenv.config({ path: '.env.local' });

const app = express();
const port = 3001;

app.use(express.json({ limit: '10mb' }));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post('/api/analyze', async (req, res) => {
  const { file, prompt } = req.body;

  if (!file || !prompt) {
    return res.status(400).json({ error: 'File and prompt are required.' });
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

    const result = await model.generateContentStream([
      prompt,
      {
        inlineData: {
          data: file.data,
          mimeType: file.mimeType,
        },
      },
    ]);

    res.setHeader('Content-Type', 'text/plain');
    for await (const chunk of result.stream) {
      res.write(chunk.text());
    }
    res.end();
  } catch (error) {
    console.error('Error analyzing file:', error);
    res.status(500).json({ error: 'Failed to analyze file.' });
  }
});

app.post('/api/generate-affidavit', async (req, res) => {
    const { file, analysis, prompt } = req.body;
  
    if (!file || !analysis || !prompt) {
      return res.status(400).json({ error: 'File, analysis, and prompt are required.' });
    }
  
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });
  
      const result = await model.generateContentStream([
        prompt,
        {
            text: `PREVIOUS ANALYSIS:\n---\n${analysis}`
        },
        {
          inlineData: {
            data: file.data,
            mimeType: file.mimeType,
          },
        },
      ]);
  
      res.setHeader('Content-Type', 'text/plain');
      for await (const chunk of result.stream) {
        res.write(chunk.text());
      }
      res.end();
    } catch (error) {
      console.error('Error generating affidavit:', error);
      res.status(500).json({ error: 'Failed to generate affidavit.' });
    }
  });

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});
