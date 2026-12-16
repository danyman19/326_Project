import { parseSyllabus } from "../services/parserService.js";

export const parse = async (req, res) => {
  try {
    const text = req.body.text;

    if (!text) return res.status(400).json({ error: "Syllabus text cannot be empty."});

    const events = parseSyllabus(text);

    return res.json({ events });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Unable to parse syllabus.",
    });
  }
};
