// The exact project code shown in the MCP special and its Shorts, generated from
// AI-Video-Series/mcp-special-code/matter-tracker/ (the verified files), so the scenes can't drift.
// Line indexes below are 0-based into these arrays. Interim versions are derived with only the
// difference the brief states ("Interim code").

/** matters_server.py (67 lines). */
export const SERVER: string[] = [
  "import json",
  "from datetime import date",
  "from pathlib import Path",
  "",
  "from mcp.server import MCPServer",
  "from mcp.server.mcpserver.exceptions import ResourceError, ToolError",
  "from mcp.types import ToolAnnotations",
  "",
  "DATA = Path(__file__).parent / \"matters.json\"",
  "mcp = MCPServer(\"Matter Tracker\")",
  "",
  "",
  "def load():",
  "    return json.loads(DATA.read_text())",
  "",
  "",
  "def save(matters):",
  "    DATA.write_text(json.dumps(matters, indent=2))",
  "",
  "",
  "@mcp.tool(annotations=ToolAnnotations(read_only_hint=True))",
  "def search_matters(text: str) -> list[dict]:",
  "    \"\"\"Find open matters whose client or title contains the text.\"\"\"",
  "    text = text.lower()",
  "    return [",
  "        {\"id\": m[\"id\"], \"client\": m[\"client\"], \"title\": m[\"title\"]}",
  "        for m in load()",
  "        if text in m[\"client\"].lower() or text in m[\"title\"].lower()",
  "    ]",
  "",
  "",
  "@mcp.tool(annotations=ToolAnnotations(destructive_hint=False))",
  "def log_time(matter_id: str, minutes: int, note: str) -> str:",
  "    \"\"\"Record time worked on a matter, in minutes, with a short note.\"\"\"",
  "    matters = load()",
  "    for m in matters:",
  "        if m[\"id\"] == matter_id:",
  "            m[\"time\"].append(",
  "                {\"date\": date.today().isoformat(), \"minutes\": minutes, \"note\": note}",
  "            )",
  "            save(matters)",
  "            total = sum(t[\"minutes\"] for t in m[\"time\"])",
  "            return f\"Logged {minutes} min on {matter_id}. Total: {total} min.\"",
  "    raise ToolError(f\"No matter with id {matter_id}\")",
  "",
  "",
  "@mcp.resource(\"matter://{matter_id}\")",
  "def matter(matter_id: str) -> str:",
  "    \"\"\"Everything we know about one matter: client, title, tasks and time.\"\"\"",
  "    for m in load():",
  "        if m[\"id\"] == matter_id:",
  "            return json.dumps(m, indent=2)",
  "    raise ResourceError(f\"No matter with id {matter_id}\")",
  "",
  "",
  "@mcp.prompt()",
  "def client_update(matter_id: str) -> str:",
  "    \"\"\"Draft a short, plain-English status update for the client.\"\"\"",
  "    return (",
  "        \"Write a five-sentence status update for the client: what we did, \"",
  "        \"what's next, and anything we need from them. No legal jargon.\\n\\n\"",
  "        + matter(matter_id)",
  "    )",
  "",
  "",
  "if __name__ == \"__main__\":",
  "    mcp.run()"
];
/** test_server.py. */
export const TEST: string[] = [
  "import asyncio",
  "import shutil",
  "",
  "from mcp import Client",
  "",
  "import matters_server",
  "",
  "",
  "def run(coro):",
  "    return asyncio.run(coro)",
  "",
  "",
  "def test_search_finds_rivera():",
  "    async def go():",
  "        async with Client(matters_server.mcp) as client:",
  "            result = await client.call_tool(\"search_matters\", {\"text\": \"rivera\"})",
  "            return result.structured_content[\"result\"]",
  "",
  "    assert [m[\"id\"] for m in run(go())] == [\"M-1042\"]",
  "",
  "",
  "def test_unknown_matter_is_a_useful_error(tmp_path, monkeypatch):",
  "    data = tmp_path / \"matters.json\"",
  "    shutil.copy(matters_server.DATA, data)",
  "    monkeypatch.setattr(matters_server, \"DATA\", data)",
  "",
  "    async def go():",
  "        async with Client(matters_server.mcp) as client:",
  "            return await client.call_tool(",
  "                \"log_time\", {\"matter_id\": \"M-9999\", \"minutes\": 30, \"note\": \"x\"}",
  "            )",
  "",
  "    result = run(go())",
  "    assert result.is_error",
  "    assert \"No matter with id M-9999\" in result.content[0].text"
];
/** app.py, the AI app (host) that uses the server. */
export const APP: string[] = [
  "import asyncio",
  "import sys",
  "",
  "import anthropic",
  "from mcp import Client, StdioServerParameters",
  "",
  "claude = anthropic.AsyncAnthropic()  # ant auth login, or set ANTHROPIC_API_KEY",
  "server = StdioServerParameters(command=sys.executable, args=[\"matters_server.py\"])",
  "",
  "",
  "async def ask(question):",
  "    async with Client(server) as mcp:",
  "        listed = await mcp.list_tools()",
  "        tools = [",
  "            {\"name\": t.name, \"description\": t.description, \"input_schema\": t.input_schema}",
  "            for t in listed.tools",
  "        ]",
  "        messages = [{\"role\": \"user\", \"content\": question}]",
  "",
  "        while True:",
  "            response = await claude.beta.messages.create(",
  "                model=\"claude-opus-5-5\",",
  "                max_tokens=16000,",
  "                betas=[\"server-side-fallback-2026-07-01\"],",
  "                fallbacks=\"default\",",
  "                tools=tools,",
  "                messages=messages,",
  "            )",
  "            messages.append({\"role\": \"assistant\", \"content\": response.content})",
  "            if response.stop_reason != \"tool_use\":",
  "                break",
  "",
  "            results = []",
  "            for block in response.content:",
  "                if block.type == \"tool_use\":",
  "                    print(f\"  -> {block.name} {block.input}\")",
  "                    result = await mcp.call_tool(block.name, block.input)",
  "                    results.append({",
  "                        \"type\": \"tool_result\",",
  "                        \"tool_use_id\": block.id,",
  "                        \"content\": [{\"type\": \"text\", \"text\": c.text} for c in result.content if c.type == \"text\"],",
  "                        \"is_error\": result.is_error,",
  "                    })",
  "            messages.append({\"role\": \"user\", \"content\": results})",
  "",
  "        if response.stop_reason == \"refusal\":",
  "            return \"The model declined this request.\"",
  "        return \"\".join(b.text for b in response.content if b.type == \"text\")",
  "",
  "",
  "if __name__ == \"__main__\":",
  "    print(asyncio.run(ask(\" \".join(sys.argv[1:]))))"
];
/** Real resources/read of matter://M-1042 after logging 30 minutes (real-output.txt). */
export const RESOURCE_OUT: string[] = [
  "{",
  "  \"id\": \"M-1042\",",
  "  \"client\": \"Rivera Bakery Ltd\",",
  "  \"title\": \"Commercial lease renewal\",",
  "  \"tasks\": [",
  "    \"Review landlord's draft lease\",",
  "    \"Send rent comparison to client\"",
  "  ],",
  "  \"time\": [",
  "    {",
  "      \"date\": \"2026-12-01\",",
  "      \"minutes\": 45,",
  "      \"note\": \"First read of draft lease\"",
  "    },",
  "    {",
  "      \"date\": \"2026-12-03\",",
  "      \"minutes\": 30,",
  "      \"note\": \"Called landlord about rent review clause\"",
  "    }",
  "  ]",
  "}"
];

// ---------- Real outputs (brief, "Real outputs", captured 2026-12-03; trimmed, not reworded) ----------

/** Raw tools/call request over Streamable HTTP (the real one also carried _meta, shown collapsed). */
export const RAW_REQUEST = [
  '{"jsonrpc": "2.0", "id": 2,',
  ' "method": "tools/call",',
  ' "params": {"name": "search_matters",',
  '            "arguments": {"text": "rivera"},',
  '            "_meta": {…}}}',
];

/** The real reply to RAW_REQUEST. */
export const RAW_RESPONSE = [
  '{"jsonrpc": "2.0", "id": 2,',
  ' "result": {',
  '   "content": [{"type": "text",',
  '     "text": "{ \\"id\\": \\"M-1042\\", \\"client\\": \\"Rivera Bakery Ltd\\", … }"}],',
  '   "isError": false,',
  '   "resultType": "complete",',
  '   "structuredContent": {"result": [{"id": "M-1042",',
  '     "client": "Rivera Bakery Ltd", "title": "Commercial lease renewal"}]}}}',
];

/** The real tools/list entry for search_matters. */
export const TOOLS_LIST = [
  '{"name": "search_matters",',
  ' "description": "Find open matters whose',
  '   client or title contains the text.",',
  ' "inputSchema": {"type": "object",',
  '   "properties": {"text": {"title": "Text",',
  '                           "type": "string"}},',
  '   "required": ["text"]},',
  ' "outputSchema": {"type": "object",',
  '   "properties": {"result": {"type": "array", …}},',
  '   "required": ["result"]}}',
];

export const META_LINE = '"_meta": {"io.modelcontextprotocol/protocolVersion": "2026-07-28", "clientCapabilities": {…}}';
export const LOG_OK = 'Logged 30 min on M-1042. Total: 75 min.';
export const ERR_VALUE = 'Error executing tool log_time';
export const ERR_TOOL = 'Error executing tool log_time: No matter with id M-9999';
export const ERR_TYPE = ['Error executing tool log_time: 1 validation error for log_timeArguments', 'minutes', '  Input should be a valid integer, unable to parse string as an integer'];
export const FASTMCP_ERR = "ModuleNotFoundError: No module named 'mcp.server.fastmcp'. This is mcp 2.x, where FastMCP was renamed to MCPServer";
export const PARSE_ERR = 'Failed to parse JSONRPC message from server';
export const UVICORN = 'Uvicorn running on http://127.0.0.1:8000';
export const PYTEST_OUT = '2 passed in 0.51s';
export const PROMPT_TEXT = "Write a five-sentence status update for the client: what we did, what's next, and anything we need from them. No legal jargon.";

/** The fake matters (brief, "Mock data spec"). */
export const MATTERS = [
  { id: 'M-1042', client: 'Rivera Bakery Ltd', title: 'Commercial lease renewal' },
  { id: 'M-1043', client: 'Sam Okafor', title: 'Will and power of attorney' },
  { id: 'M-1044', client: 'Northwind Cycles', title: 'Supplier contract dispute' },
];

// ---------- Commands and config (brief, "Project code") ----------

export const PS = 'PS C:\\Users\\sam\\matter-tracker>';
export const VPS = '(.venv) PS C:\\Users\\sam\\matter-tracker>';
export const SETUP_TERM = [`${PS} py -3 -m venv .venv`, `${PS} .venv\\Scripts\\activate`, `${VPS} pip install "mcp[cli]"`];
export const DEV_CMD = `${VPS} mcp dev matters_server.py`;
export const ADD_LOCAL = 'claude mcp add matters -- C:\\Users\\sam\\matter-tracker\\.venv\\Scripts\\python.exe C:\\Users\\sam\\matter-tracker\\matters_server.py';
export const ADD_REMOTE = 'claude mcp add --transport http matters https://mcp.matters.example/mcp';
export const APP_CMD = 'python app.py Log 30 minutes on the Rivera Bakery lease: I called the landlord about the rent review clause.';
export const DESKTOP_CONFIG = [
  '{',
  '  "mcpServers": {',
  '    "matters": {',
  '      "command": "C:\\\\Users\\\\sam\\\\matter-tracker\\\\.venv\\\\Scripts\\\\python.exe",',
  '      "args": ["C:\\\\Users\\\\sam\\\\matter-tracker\\\\matters_server.py"]',
  '    }',
  '  }',
  '}',
];

/** Scene 32 interim: log_time's last line with a plain ValueError. */
export const VALUE_ERROR_LINE = '    raise ValueError(f"No matter with id {matter_id}")';
/** Scene 37 interim: the stray print added above `text = text.lower()`. */
export const PRINT_LINE = '    print("searching for", text)';
/** Scene 43 interim: the last line for Streamable HTTP. */
export const HTTP_RUN = '    mcp.run(transport="streamable-http")';

/** The first matter in matters.json, as stored (before any time is logged). */
export const MATTERS_JSON: string[] = [
  "[",
  "  {",
  "    \"id\": \"M-1042\",",
  "    \"client\": \"Rivera Bakery Ltd\",",
  "    \"title\": \"Commercial lease renewal\",",
  "    \"tasks\": [\"Review landlord's draft lease\", \"Send rent comparison to client\"],",
  "    \"time\": [{\"date\": \"2026-12-01\", \"minutes\": 45, \"note\": \"First read of draft lease\"}]",
  "  },"
];
