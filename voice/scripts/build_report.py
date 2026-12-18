"""Build outputs/compare.html: a side-by-side (optionally blind) listening page.

Standard library only:  python build_report.py <outputs dir>
"""
import html
import json
import sys
from pathlib import Path

ENGINES = ["qwen3-tts", "chatterbox"]


def main():
    out = Path(sys.argv[1] if len(sys.argv) > 1 else "outputs").resolve()
    voices = sorted(p for p in out.iterdir() if p.is_dir())
    sections = []
    for v in voices:
        data = {}
        for e in ENGINES:
            f = v / e / "timings.json"
            if f.exists():
                data[e] = json.loads(f.read_text(encoding="utf-8"))
        if not data:
            continue
        # stats table
        rows = []
        for e, d in data.items():
            rtfs = [i["rtf"] for i in d["items"] if i["rtf"]]
            avg = sum(rtfs) / len(rtfs) if rtfs else 0
            wers = [i["wer"] for i in d["items"] if "wer" in i]
            wer_txt = f"{100 * sum(wers) / len(wers):.1f}%" if wers else "â€“"
            rows.append(f"<tr><td>{e}</td><td>{d['load_s']}s</td><td>{d['peak_vram_gb']} GB</td>"
                        f"<td>{avg:.2f}Ã— ({'faster' if avg < 1 else 'slower'} than real time)</td><td>{wer_txt}</td></tr>")
        ref = next(iter(data.values()))["voice"]
        n_lines = max(len(d["items"]) for d in data.values())
        lines_html = []
        for i in range(n_lines):
            text = next((d["items"][i]["text"] for d in data.values() if i < len(d["items"])), "")
            cells = []
            for e, d in data.items():
                if i < len(d["items"]):
                    src = f"{v.name}/{e}/{d['items'][i]['file']}"
                    cells.append(f'<div class="cell" data-engine="{e}"><div class="lbl">{e}</div>'
                                 f'<audio controls preload="none" src="{html.escape(src)}"></audio>'
                                 f'<select><option value="">rateâ€¦</option>' +
                                 "".join(f"<option>{n}</option>" for n in range(1, 6)) + "</select></div>")
            lines_html.append(f'<div class="line"><p>{html.escape(text)}</p><div class="cells">{"".join(cells)}</div></div>')
        sections.append(f"""
<section data-voice="{html.escape(v.name)}">
  <h2>Voice: {html.escape(v.name)}</h2>
  <p>Reference: <audio controls preload="none" src="../refs/{html.escape(ref)}"></audio></p>
  <table><tr><th>Engine</th><th>Load</th><th>Peak VRAM</th><th>Avg. speed (gen time Ã· audio length)</th><th>Word error rate (Whisper)</th></tr>{''.join(rows)}</table>
  {''.join(lines_html)}
  <button class="tally">Show my scores</button><pre class="result"></pre>
</section>""")

    page = f"""<!DOCTYPE html><html><head><meta charset="utf-8"><title>Voice clone comparison</title>
<style>
body{{font:15px/1.5 system-ui,sans-serif;max-width:1100px;margin:2rem auto;padding:0 1rem;color:#222}}
table{{border-collapse:collapse;margin:.5rem 0 1.5rem}}td,th{{border:1px solid #ccc;padding:.3rem .6rem;text-align:left}}
.line{{border-top:1px solid #ddd;padding:.8rem 0}}.line p{{margin:0 0 .4rem;font-style:italic}}
.cells{{display:flex;gap:1rem;flex-wrap:wrap}}.cell{{background:#f5f5f5;padding:.5rem;border-radius:6px}}
.lbl{{font-weight:600;font-size:13px}}audio{{width:260px;display:block}}
body.blind .lbl{{visibility:hidden}} body.blind table{{display:none}}
</style></head><body>
<h1>Voice clone comparison</h1>
<label><input type="checkbox" id="blind"> Blind mode (hide and shuffle engine names, so you rate by ear only)</label>
{''.join(sections) or '<p>No outputs yet.</p>'}
<script>
const blind=document.getElementById('blind');
blind.onchange=()=>{{document.body.classList.toggle('blind',blind.checked);
  if(blind.checked)document.querySelectorAll('.cells').forEach(c=>{{[...c.children].sort(()=>Math.random()-.5).forEach(x=>c.appendChild(x))}});}};
document.querySelectorAll('.tally').forEach(b=>b.onclick=()=>{{const s=b.closest('section'),t={{}};
  s.querySelectorAll('.cell').forEach(c=>{{const v=+c.querySelector('select').value;if(v){{(t[c.dataset.engine]??=[]).push(v)}}}});
  s.querySelector('.result').textContent=Object.entries(t).map(([e,a])=>e+': avg '+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2)+' over '+a.length+' lines').join('\\n')||'Rate some lines first.';}});
</script></body></html>"""
    (out / "compare.html").write_text(page, encoding="utf-8")
    print(f"Wrote {out / 'compare.html'}")


if __name__ == "__main__":
    main()
