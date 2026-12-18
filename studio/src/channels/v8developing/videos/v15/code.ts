// The exact project code shown in Video 15 and its Shorts, copied from the brief's
// "Project code" section ("Video 15 Brief Adding an AI Feature to an App You Already Have.md").

export const AI_PY = [
  'import json',
  'import anthropic',
  '',
  'client = anthropic.Anthropic(timeout=10, max_retries=1)  # reads ANTHROPIC_API_KEY',
  '',
  'PROMPT = """You read booking request emails for a restaurant.',
  'Fill in the booking. Date as YYYY-MM-DD, time as HH:MM (24-hour).',
  'If a detail is missing, leave it empty, or 0 for party_size.',
  'Today is {today}."""',
  '',
  'SCHEMA = {',
  '    "type": "object",',
  '    "properties": {',
  '        "name": {"type": "string"},',
  '        "date": {"type": "string"},',
  '        "time": {"type": "string"},',
  '        "party_size": {"type": "integer"},',
  '    },',
  '    "required": ["name", "date", "time", "party_size"],',
  '    "additionalProperties": False,',
  '}',
  '',
  '',
  'def prefill(email_text, today):',
  '    try:',
  '        message = client.messages.create(',
  '            model="claude-haiku-5-5",',
  '            max_tokens=200,',
  '            system=PROMPT.format(today=today),',
  '            messages=[{"role": "user", "content": email_text}],',
  '            output_config={"format": {"type": "json_schema", "schema": SCHEMA}},',
  '        )',
  '        if message.stop_reason != "end_turn":',
  '            return None',
  '        text = next(b.text for b in message.content if b.type == "text")',
  '        return json.loads(text)',
  '    except (anthropic.APIError, ValueError, StopIteration):',
  '        return None  # no suggestion: the form stays empty, like before',
];

/** Index of the line `def prefill(` in AI_PY; the function is shown on its own in scenes 6–7. */
const DEF = AI_PY.indexOf('def prefill(email_text, today):');
export const PREFILL = AI_PY.slice(DEF);
/** Line numbers inside PREFILL for the highlights. */
export const PREFILL_HL = {
  model: PREFILL.findIndex((l) => l.includes('model=')),
  system: PREFILL.findIndex((l) => l.includes('system=')),
  output: PREFILL.findIndex((l) => l.includes('output_config')),
  stop: PREFILL.findIndex((l) => l.includes('stop_reason')),
  except: PREFILL.findIndex((l) => l.includes('except')),
  none: PREFILL.findIndex((l) => l.includes('return None  #')),
};

export const CLIENT_LINE = AI_PY[3];
export const PROMPT_LINES = AI_PY.slice(5, 9);
export const SCHEMA_LINES = AI_PY.slice(10, 21);

/** The lines added to the existing app.py. */
export const APP_ADDED = [
  'import logging',
  'import os',
  'from datetime import date',
  '',
  'import ai',
  '',
  'AI_PREFILL = os.environ.get("AI_PREFILL") == "on"',
  'log = logging.getLogger("ai")',
  '',
  '',
  '@app.post("/bookings/prefill")',
  'def prefill_booking():',
  '    email = request.form["email"]',
  '    booking = ai.prefill(email, date.today().isoformat()) if AI_PREFILL else None',
  '    log.info("prefill ok=%s", booking is not None)',
  '    return render_template(',
  '        "new_booking.html", booking=booking or {}, email=email, ai_prefill=AI_PREFILL',
  '    )',
];

/** The block added above the existing form in templates/new_booking.html. */
export const TEMPLATE_ADDED = [
  '{% if ai_prefill %}',
  '<form method="post" action="/bookings/prefill">',
  '  <textarea name="email" placeholder="Paste the booking email"></textarea>',
  '  <button>Fill from email</button>',
  '</form>',
  '{% endif %}',
];

export const CHECK_PY = [
  'import json',
  'from ai import prefill',
  '',
  'with open("past_bookings.json", encoding="utf-8") as f:',
  '    cases = json.load(f)',
  '',
  'passed = 0',
  'for case in cases:',
  '    got = prefill(case["email"], case["today"])',
  '    ok = got == case["booking"]',
  '    passed += ok',
  '    print("PASS" if ok else "FAIL", case["booking"]["name"], "" if ok else got)',
  '',
  'print(f"{passed}/{len(cases)} match what staff typed")',
];

/** The three past bookings shown (of twenty). */
export const CASES = [
  {
    today: '2026-11-02',
    email: 'Hi! Could we get a table for 4 this Saturday at 7:30pm? Name is Sam Lee. Thanks!',
    booking: { name: 'Sam Lee', date: '2026-11-07', time: '19:30', party_size: 4 },
  },
  {
    today: '2026-11-05',
    email: 'Hello, booking for two on 14 November, around 8 in the evening. Alex Kim',
    booking: { name: 'Alex Kim', date: '2026-11-14', time: '20:00', party_size: 2 },
  },
  {
    today: '2026-11-09',
    email: 'Table for 6 next Friday at noon please, under Jordan Park.',
    booking: { name: 'Jordan Park', date: '2026-11-13', time: '12:00', party_size: 6 },
  },
] as const;

/** Example output (labelled on screen): the model's JSON for the Sam Lee email. */
export const SAM_JSON = ['{', '  "name": "Sam Lee",', '  "date": "2026-11-07",', '  "time": "19:30",', '  "party_size": 4', '}'];

/** Example output: check.py run (3 shown of 20). */
export const CHECK_RUN = ['> python check.py', 'PASS Sam Lee', 'PASS Alex Kim', 'PASS Jordan Park', '…', '20/20 match what staff typed'];

/** Example output: the log lines in scene 11 (mock-up). */
export const LOG_LINES = ['INFO ai prefill ok=True', 'INFO ai prefill ok=True', 'INFO ai prefill ok=False', 'INFO ai prefill ok=True'];
