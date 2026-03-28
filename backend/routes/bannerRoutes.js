const express = require('express');
const router = express.Router();
const Banner = require('../models/Banner');
const { generateBanner } = require('../services/bannerService');
const { parseBannerPrompt } = require('../services/aiService');

router.post('/generate', async (req, res) => {
  try {
    const { occasion, message, subHeadline, size, format } = req.body;

    if (!occasion || !message) {
      return res.status(400).json({ error: 'Occasion/Title and message are required' });
    }

    const outputFormat = format === 'gif' ? 'gif' : 'png';
    // Generate banner image buffer using canvas
    const imageBuffer = await generateBanner(occasion, message, subHeadline, size, '', outputFormat);

    // Save metadata to database
    let newBanner = null;
    try {
      newBanner = new Banner({
        occasion,
        message,
        subHeadline,
        size
      });
      await newBanner.save();
    } catch (dbError) {
      console.warn("Could not save to MongoDB. Skipping DB save.", dbError.message);
    }

    const base64Image = imageBuffer.toString('base64');
    const dataUri = `data:image/${outputFormat};base64,${base64Image}`;

    res.json({
      success: true,
      banner: newBanner || { occasion, message, _id: "mock-id-db-offline" },
      imageUrl: dataUri,
    });
  } catch (error) {
    console.error('Error generating banner:', error);
    res.status(500).json({ error: 'Internal server error while generating banner' });
  }
});

router.post('/generate-from-prompt', async (req, res) => {
  try {
    const { prompt, size, format } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // 1. Parse prompt with AI
    const parsedData = await parseBannerPrompt(prompt);
    
    // Fallbacks if AI omits something
    const occasion = parsedData.occasion || 'generic';
    const businessContext = parsedData.businessContext || '';
    const message = parsedData.headline || 'Special Offer';
    const subHeadline = parsedData.offer || parsedData.subHeadline || '';
    const date = parsedData.date || '';
    const venue = parsedData.venue || '';

    console.log('Parsed:', { occasion, businessContext, message, subHeadline, date, venue });

    // 2. Generate banner
    const outputFormat = format === 'gif' ? 'gif' : 'png';
    const imageBuffer = await generateBanner(occasion, message, subHeadline, size, businessContext, outputFormat, date, venue);

    // Save metadata to database optionally... We'll just save it as a normal banner for now.
    let newBanner = null;
    try {
      newBanner = new Banner({
        occasion: `${occasion} (${businessContext})`,
        message,
        subHeadline,
        size
      });
      await newBanner.save();
    } catch (dbError) {
      console.warn("Could not save to MongoDB. Skipping DB save.", dbError.message);
    }

    const base64Image = imageBuffer.toString('base64');
    const dataUri = `data:image/${outputFormat};base64,${base64Image}`;

    res.json({
      success: true,
      parsedData,
      banner: newBanner || { occasion, message, _id: "mock-id-db-offline" },
      imageUrl: dataUri,
    });
  } catch (error) {
    console.error('Error in /generate-from-prompt:', error);
    res.status(500).json({ error: error.message || 'Internal server error while parsing prompt' });
  }
});

module.exports = router;
