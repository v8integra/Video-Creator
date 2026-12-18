// What to capture of the Tip Calculator at each slice. Used by scripts/capture-build.mjs.
export const viewport = { width: 480, height: 900 };

const slow = { delay: 90 };
const bill = (page, text, opts) => page.getByLabel('Bill amount').pressSequentially(text, opts);
const tip = (page, pct) => page.getByRole('button', { name: `${pct}%` }).click();
const addPeople = async (page, n, pause = 0) => {
  for (let i = 0; i < n; i++) {
    await page.getByRole('button', { name: 'Add a person' }).click();
    if (pause) await page.waitForTimeout(pause);
  }
};
const toggle = (page, label) => page.getByLabel(label).check();

export const shots = {
  1: [{ name: 'blank', run: async () => {} }],
  2: [{ name: 'blank', run: async () => {} }],
  3: [
    { name: 'empty', run: async () => {} },
    { name: 'filled', run: async (p) => { await bill(p, '100'); await tip(p, 15); await addPeople(p, 2); } },
  ],
  4: [
    { name: 'hint', run: async () => {} },
    { name: 'uneven', run: async (p) => { await bill(p, '100'); await tip(p, 15); await addPeople(p, 2); } },
    {
      name: 'clip', video: true,
      run: async (p) => {
        await p.waitForTimeout(600);
        await bill(p, '100', slow); await p.waitForTimeout(500);
        await tip(p, 15); await p.waitForTimeout(500);
        await addPeople(p, 2, 450); await p.waitForTimeout(1200);
      },
    },
  ],
  5: [
    { name: 'rounded', run: async (p) => { await bill(p, '100'); await tip(p, 15); await addPeople(p, 2); await toggle(p, 'Round up each share'); } },
    { name: 'dollar-gap', run: async (p) => { await bill(p, '40.01'); await tip(p, 15); await addPeople(p, 1); await toggle(p, 'Round up each share'); } },
  ],
  6: [
    { name: 'keep-off', run: async (p) => { await bill(p, '40.01'); await tip(p, 15); await addPeople(p, 1); await toggle(p, 'Round up each share'); } },
    { name: 'keep-even', run: async (p) => { await bill(p, '40.01'); await tip(p, 15); await addPeople(p, 1); await toggle(p, 'Round up each share'); await toggle(p, 'Keep all shares even'); } },
    {
      name: 'focus', run: async (p) => {
        await bill(p, '40.01');
        for (let i = 0; i < 3; i++) await p.keyboard.press('Tab');
      },
    },
    {
      name: 'clip', video: true,
      run: async (p) => {
        await p.waitForTimeout(600);
        await bill(p, '40.01', slow); await p.waitForTimeout(500);
        await tip(p, 15); await p.waitForTimeout(400);
        await addPeople(p, 1); await p.waitForTimeout(900);
        await toggle(p, 'Round up each share'); await p.waitForTimeout(1200);
        await toggle(p, 'Keep all shares even'); await p.waitForTimeout(1500);
      },
    },
  ],
};
