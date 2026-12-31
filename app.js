import express from 'express';

const OPERATIONS = {
  add: (a, b) => a + b,
  subtract: (a, b) => a - b,
  multiply: (a, b) => a * b,
  divide: (a, b) => {
    if (b === 0) {
      return { error: 'Division by zero is not allowed.' };
    }
    return a / b;
  },
};

/**
 * Parses a query parameter into a finite number, or returns null if invalid.
 * @param {unknown} value
 * @returns {number | null}
 */
function parseFiniteNumber(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    return null;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

const app = express();

app.get('/', (_req, res) => {
  res.json({
    name: 'Calculator API',
    endpoints: Object.keys(OPERATIONS).map((op) => `GET /${op}?a=<number>&b=<number>`),
    health: 'GET /health',
  });
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

for (const [name, compute] of Object.entries(OPERATIONS)) {
  app.get(`/${name}`, (req, res) => {
    const a = parseFiniteNumber(req.query.a);
    const b = parseFiniteNumber(req.query.b);

    if (a === null || b === null) {
      return res.status(400).json({
        error: "Query parameters 'a' and 'b' must be valid finite numbers.",
      });
    }

    const output = compute(a, b);
    if (typeof output === 'object' && output !== null && 'error' in output) {
      return res.status(400).json({ error: output.error });
    }

    return res.json({
      operation: name,
      a,
      b,
      result: output,
    });
  });
}

export default app;
