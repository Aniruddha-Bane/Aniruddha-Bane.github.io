import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CELL_RATIO, layoutField, nearest } from '../../src/field/layout.ts'

const screens = [
  { name: 'phone', width: 390, height: 1100, avoid: [{ x: 0, y: 0, width: 390, height: 500 }] },
  { name: 'tablet', width: 768, height: 1024, avoid: [{ x: 0, y: 0, width: 620, height: 470 }] },
  { name: 'laptop', width: 1440, height: 900, avoid: [{ x: 0, y: 0, width: 760, height: 620 }, { x: 1050, y: 300, width: 300, height: 600 }] },
  { name: 'wide', width: 1920, height: 1080, avoid: [{ x: 0, y: 0, width: 900, height: 700 }] },
]

for (const { name, ...screen } of screens) {
  test(`${name}: exactly 984 figures, one odd, none cropped or over text`, () => {
    for (let seed = 1; seed <= 8; seed++) {
      const { figures, cell, odd } = layoutField({ ...screen, count: 984, looks: 6, seed })
      assert.equal(figures.length, 984)
      assert.ok(Number.isInteger(odd) && odd >= 0 && odd < 984)
      for (const f of figures) {
        assert.ok(f.x > cell * 0.4 && f.x < screen.width - cell * 0.4)
        assert.ok(f.y > cell * CELL_RATIO * 0.4 && f.y < screen.height - cell * CELL_RATIO * 0.4)
        for (const a of screen.avoid) assert.ok(!(f.x > a.x && f.x < a.x + a.width && f.y > a.y && f.y < a.y + a.height))
      }
    }
  })
}

test('the same seed gives the same crowd', () => {
  const options = { width: 800, height: 600, avoid: [], count: 984, looks: 6, seed: 7 }
  assert.deepEqual(layoutField(options), layoutField(options))
})

test('nearest finds a figure only within reach', () => {
  const { figures } = layoutField({ width: 800, height: 600, avoid: [], count: 984, looks: 6, seed: 3 })
  const target = figures[500]!
  assert.equal(nearest(figures, target.x + 1, target.y, 10), 500)
  assert.equal(nearest(figures, -500, -500, 10), null)
})
