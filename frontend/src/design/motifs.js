const TURNS = ['-16deg', '11deg', '8deg', '-12deg', '15deg', '-7deg', '18deg', '-10deg']

function side(edge, tops) {
  return tops.map((top, index) => ({
    id: `${edge}-${index}`,
    turn: TURNS[index % TURNS.length],
    top,
    [edge]: '2px',
  }))
}

function strip(edge, xs) {
  return xs.map((x, index) => ({
    id: `${edge}-${index}`,
    turn: TURNS[(index + 2) % TURNS.length],
    left: x,
    [edge]: '2px',
  }))
}

export const TEXTILE_KINDS = ['scissors', 'thread', 'tape', 'needle']
export const BABY_KINDS = ['moon', 'star', 'bear', 'cloud']

export const RAIL_SLOTS = [
  ...side('left', ['7%', '18%', '29%', '40%', '51%', '62%', '73%', '84%', '94%']),
  ...side('right', ['12%', '23%', '34%', '45%', '56%', '67%', '78%', '89%']),
]

export const FIELD_SLOTS = [
  ...RAIL_SLOTS,
  ...strip('top', ['6%', '20%', '34%', '48%', '62%', '76%', '90%']),
  ...strip('bottom', ['11%', '27%', '43%', '59%', '75%', '91%']),
]

function gutter(edge, inset, tops, band) {
  return tops.map((top, index) => ({
    id: `${band}-${edge}-${index}`,
    turn: TURNS[(index + 4) % TURNS.length],
    top,
    [edge]: inset,
    gutter: band,
  }))
}

export const SPREAD_SLOTS = [
  ...FIELD_SLOTS,
  ...gutter('left', '56px', ['24%', '48%', '72%'], 'a'),
  ...gutter('right', '56px', ['30%', '54%', '78%'], 'a'),
  ...gutter('left', '128px', ['18%', '42%', '66%', '88%'], 'b'),
  ...gutter('right', '128px', ['22%', '46%', '70%'], 'b'),
  ...gutter('left', '200px', ['34%', '62%'], 'c'),
  ...gutter('right', '200px', ['28%', '58%', '84%'], 'c'),
]

export const PANEL_SLOTS = [
  ...strip('top', ['5%', '18%', '32%', '46%', '60%', '74%', '88%']),
  ...side('left', ['30%', '48%', '66%']),
  ...side('right', ['36%', '54%', '72%']),
]
