// Headless playthrough smoke test. Plays each level end-to-end (quiz, riddle,
// drag-drop, then break the seal) and asserts the win/Codex screen. Fails on any
// console error. Runs against a live preview server in simulated mode.
import { chromium } from 'playwright'

const URL = process.env.URL || 'http://localhost:4173/'

const CONFIG = {
  giza: {
    cardMatch: 'Pyramid',
    quizAnswers: [0, 1],
    riddle: 'nose',
    ddOrder: ['☉', '⛵', '⚖', '⚘'],
    riddleNode: 'Sphinx',
    midNodes: ['Causeway', 'Temple'],
    exitNode: 'Chamber',
    codexIncludes: 'Giza',
  },
  rome: {
    cardMatch: 'Arena',
    quizAnswers: [1, 0],
    riddle: 'three',
    ddOrder: ['☀', '⚖', '🛡', '🏆'],
    riddleNode: 'Arch',
    midNodes: ['Via Sacra', 'Temple of Saturn'],
    exitNode: 'Gladiators',
    codexIncludes: 'Colosseum',
  },
  angkor: {
    cardMatch: 'Jungle Throne',
    quizAnswers: [0, 0],
    riddle: 'tree',
    ddOrder: ['🐍', '🐢', '🌀', '⚱'],
    riddleNode: 'Ta Prohm',
    midNodes: ['Bas-Relief Gallery'],
    exitNode: 'Central Sanctuary',
    codexIncludes: 'Angkor',
  },
}

const errors = []
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message))
const log = (s) => console.log(s)

async function dragLook(dx) {
  const box = await page.locator('.pano-fallback').boundingBox()
  const cx = box.x + box.width / 2
  const cy = box.y + box.height / 2
  await page.mouse.move(cx, cy)
  await page.mouse.down()
  await page.mouse.move(cx + dx, cy, { steps: 8 })
  await page.mouse.up()
  await page.waitForTimeout(120)
}
async function rotateUntil(selector, max = 32) {
  for (let i = 0; i < max; i++) {
    if (await page.locator(selector).first().isVisible().catch(() => false)) return true
    await dragLook(-100)
  }
  return page.locator(selector).first().isVisible().catch(() => false)
}
async function travel(dest) {
  await page.locator('.destinations-toggle').click()
  await page.locator('.destination', { hasText: dest }).click()
  await page.waitForTimeout(300)
  log(`  ✓ travelled to ${dest}`)
}
async function dismissToast() {
  if (await page.locator('.toast').isVisible().catch(() => false)) {
    await page.locator('.toast').click()
  }
  await page.waitForTimeout(50)
}

async function solveQuiz(answers) {
  await rotateUntil('.hotspot:not(.hotspot--solved)')
  await page.locator('.hotspot:not(.hotspot--solved)').first().click()
  await page.waitForSelector('.quiz-option')
  for (let q = 0; q < answers.length; q++) {
    await page.locator('.quiz-option').nth(answers[q]).click()
    await page.getByRole('button', { name: /^Submit$/ }).click()
    if (q < answers.length - 1) {
      await page.getByRole('button', { name: /Next question/i }).click()
    } else {
      await page.getByRole('button', { name: /Claim Fragment/i }).click()
    }
  }
  await page.waitForTimeout(2200) // let the fragment FX finish
  await dismissToast()
}
async function solveRiddle(answer) {
  await rotateUntil('.hotspot:not(.hotspot--solved)')
  await page.locator('.hotspot:not(.hotspot--solved)').first().click()
  await page.waitForSelector('.riddle-input')
  await page.locator('.riddle-input').fill(answer)
  await page.getByRole('button', { name: /^Answer$/ }).click()
  await page.waitForTimeout(2200)
  await dismissToast()
}
async function solveDragDrop(order) {
  await rotateUntil('.hotspot:not(.hotspot--solved)')
  await page.locator('.hotspot:not(.hotspot--solved)').first().click()
  await page.waitForSelector('.dd-list')
  for (let t = 0; t < order.length; t++) {
    for (let pass = 0; pass < 6; pass++) {
      const labels = await page.locator('.dd-item .dd-label').allTextContents()
      const cur = labels.findIndex((x) => x.trim().startsWith(order[t]))
      if (cur === t) break
      await page.locator('.dd-item').nth(cur).locator('button[aria-label="Move up"]').click()
      await page.waitForTimeout(30)
    }
  }
  await page.getByRole('button', { name: /Restore the artifact/i }).click()
  await page.waitForTimeout(3400) // complete-compass FX
  await dismissToast()
}

async function playLevel(key) {
  const c = CONFIG[key]
  log(`\n=== Level: ${key} ===`)
  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.locator('.level-card', { hasText: c.cardMatch }).click()
  await page.getByRole('button', { name: /Begin the Expedition/i }).click()
  await page.waitForSelector('.game')

  await solveQuiz(c.quizAnswers)
  log('  ✓ solved quiz — fragment 1')
  await travel(c.riddleNode)
  await solveRiddle(c.riddle)
  log('  ✓ solved riddle — fragment 2')
  for (const n of c.midNodes) await travel(n)
  await solveDragDrop(c.ddOrder)
  log('  ✓ solved drag-drop — fragment 3 (compass restored)')
  await travel(c.exitNode)
  await rotateUntil('.exit-prompt')
  await page.locator('.exit-prompt').click()
  await page.waitForSelector('.win-screen', { timeout: 5000 })
  const codex = await page.locator('.codex h2').textContent()
  if (!codex.includes(c.codexIncludes)) throw new Error(`Wrong codex: ${codex}`)
  log(`  ✓ WON — ${codex.trim()}`)
}

try {
  for (const key of Object.keys(CONFIG)) await playLevel(key)
} catch (e) {
  console.error('✗ SMOKE TEST FAILED:', e.message)
  await page.screenshot({ path: 'smoke-fail.png' }).catch(() => {})
  errors.push('TEST-FLOW: ' + e.message)
} finally {
  await browser.close()
}

if (errors.length) {
  console.error('\n--- console / errors ---')
  errors.forEach((e) => console.error('  ' + e))
  process.exit(1)
} else {
  console.log('\n✅ All levels completed — no console errors.')
}
