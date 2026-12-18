// The exact project code shown in Video 13 and its Shorts, copied from the brief's
// "Project code" section ("Video 13 Brief Your First AI App in an Afternoon.md").
// Interim versions are derived from the final file with only the difference the brief states.

export const APP_IMPORTS = ['import anthropic', 'from flask import Flask, render_template, request'];

export const APP_SETUP = ['app = Flask(__name__)', 'client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY'];

export const PROMPT_FULL = [
  'PROMPT = """You sort customer support tickets.',
  'Reply with one category: billing, bug or account.',
  'Then a dash, then one sentence that sums up the ticket.',
  'Example: billing - The customer was charged twice."""',
];

/** Scene 6: only the first two prompt lines; the format and example lines arrive in scene 9. */
export const PROMPT_FIRST = ['PROMPT = """You sort customer support tickets.', 'Reply with one category: billing, bug or account."""'];

export const SUMMARIZE = [
  'def summarize(ticket):',
  '    message = client.messages.create(',
  '        model="claude-haiku-5-5",',
  '        max_tokens=100,',
  '        system=PROMPT,',
  '        messages=[{"role": "user", "content": ticket}],',
  '    )',
  '    return "".join(b.text for b in message.content if b.type == "text")',
];

export const ROUTE = [
  '@app.route("/", methods=["GET", "POST"])',
  'def home():',
  '    answer = None',
  '    if request.method == "POST":',
  '        try:',
  '            answer = summarize(request.form["ticket"])',
  '        except anthropic.APIError:',
  '            answer = "Sorry, the model didn\'t answer. Try again."',
  '    return render_template("index.html", answer=answer)',
];

export const APP_PY = [...APP_IMPORTS, '', ...APP_SETUP, '', ...PROMPT_FULL, '', '', ...SUMMARIZE, '', '', ...ROUTE];

/** Scene 5: the first request, before the function exists. */
export const FIRST_REQUEST = [
  'import anthropic',
  '',
  'client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY',
  '',
  'message = client.messages.create(',
  '    model="claude-haiku-5-5",',
  '    max_tokens=100,',
  '    messages=[{"role": "user", "content": "Say hello in five words."}],',
  ')',
  'print("".join(b.text for b in message.content if b.type == "text"))',
];

export const INDEX_HTML = [
  '<!doctype html>',
  '<title>Ticket Sorter</title>',
  '<h1>Ticket Sorter</h1>',
  '<form method="post">',
  '  <textarea name="ticket" rows="5" cols="50"></textarea>',
  '  <button>Summarize</button>',
  '</form>',
  '{% if answer %}<p>{{ answer }}</p>{% endif %}',
];

export const CHECK_PY = [
  'from app import summarize',
  '',
  'examples = [',
  '    ("I was charged twice this month.", "billing"),',
  '    ("The app crashes when I upload a photo.", "bug"),',
  '    ("I can\'t reset my password.", "account"),',
  ']',
  '',
  'for ticket, expected in examples:',
  '    answer = summarize(ticket)',
  '    result = "PASS" if answer.lower().startswith(expected) else "FAIL"',
  '    print(result, expected, "|", answer)',
];

export const PS = 'PS C:\\Users\\sam\\ticket-sorter>';
export const VPS = '(.venv) PS C:\\Users\\sam\\ticket-sorter>';

export const SETUP_TERM = [
  `${PS} py -3 -m venv .venv`,
  `${PS} .venv\\Scripts\\activate`,
  `${VPS} pip install anthropic flask`,
  `${VPS} $env:ANTHROPIC_API_KEY = "sk-ant-…"`,
];

export const RUN_TERM = [`${VPS} flask --app app run`, ' * Running on http://127.0.0.1:5000'];

/** Example outputs (labelled on screen). */
export const HELLO_OUT = 'Hello there, nice meeting you!';
export const TICKET = 'I was charged twice this month.';
export const ANSWER = 'billing - The customer was charged twice this month.';
export const CHECK_OUT = [
  'PASS billing | billing - The customer was charged twice this month.',
  'PASS bug | bug - The app crashes when the user uploads a photo.',
  'PASS account | account - The customer can\'t reset their password.',
];
export const ERROR_MSG = "Sorry, the model didn't answer. Try again.";
