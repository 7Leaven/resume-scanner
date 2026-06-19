// api/scan.js
// This runs on Vercel's servers, never in the browser — so your API key stays hidden.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { resumeText, roleText } = req.body || {};

  if (!resumeText || !resumeText.trim()) {
    return res.status(400).json({ error: 'Resume text is required' });
  }

  // Simple length guard to control cost per request
  const trimmedResume = resumeText.slice(0, 8000);
  const trimmedRole = (roleText || '').slice(0, 2000);

  const systemPrompt = `You are an ATS-resume and recruiter-screening simulator for entry-level Indian tech job seekers (CS students, final-year, freshers).
Given a resume's raw text and an optional target role/job description, evaluate it honestly and critically.

Return ONLY valid JSON, no markdown code fences, no preamble, no explanation outside the JSON. Match this exact schema:

{
  "ats_score": <integer 0-100, how likely an ATS parser + recruiter skim would correctly read and favorably rate this resume>,
  "summary": "<1-2 sentence honest overall read>",
  "strengths": ["<short string>", "... up to 4"],
  "gaps": ["<short string, specific and actionable>", "... up to 5"],
  "keyword_suggestions": ["<keyword or phrase missing relative to target role, or generally valuable for the candidate's field if no role given>", "... up to 8"],
  "rewritten_bullets": [
    {"original": "<a real weak bullet line copied from their resume>", "improved": "<rewritten version: quantified, action-verb-led, concise>"}
  ]
}

Limit rewritten_bullets to the 3 weakest, most improvable lines. Be specific and concrete, not generic. Base everything on the actual resume text given — never invent content that isn't implied by it. Keep the whole response compact.`;

  const userContent = `RESUME TEXT:\n${trimmedResume}\n\nTARGET ROLE / JOB DESCRIPTION (optional, may be empty):\n${trimmedRole || '(none provided — evaluate generally for entry-level tech roles)'}`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1000,
        system: systemPrompt,
        messages: [{ role: 'user', content: userContent }]
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Anthropic API error:', errText);
      return res.status(502).json({ error: 'Upstream API error' });
    }

    const data = await response.json();
    const textBlock = (data.content || []).find((c) => c.type === 'text');
    let raw = textBlock ? textBlock.text : '';
    raw = raw.replace(/```json|```/g, '').trim();

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      console.error('JSON parse failed:', raw);
      return res.status(502).json({ error: 'Could not parse model response' });
    }

    return res.status(200).json(parsed);
  } catch (err) {
    console.error('Scan error:', err);
    return res.status(500).json({ error: 'Scan failed. Try again.' });
  }
}
