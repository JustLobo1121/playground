// tipos del aes( starter y completo )
export interface BlockCipher {
  id: 'saes' | 'aes'
  label: string
  blockSize: number
  keySizes: number[]
  encryptBlock(block: Uint8Array, key: Uint8Array): Uint8Array
  decryptBlock(block: Uint8Array, key: Uint8Array): Uint8Array
}

// conversiones hex | text | bytes
export const hexToBytes = (hex: string): Uint8Array => {
  const clean = hex.replace(/\s+/g, '')
  if (clean.length % 2 !== 0 || /[^0-9a-fA-F]/.test(clean)) throw new Error('Hex inválido')
  return Uint8Array.from(clean.match(/.{2}/g) ?? [], b => parseInt(b, 16))
}

export const bytesToHex = (bytes: Uint8Array): string =>
  Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')

export const textToBytes = (t: string) => new TextEncoder().encode(t)
export const bytesToText = (b: Uint8Array) => new TextDecoder().decode(b)

/** Multiplica por 2 en GF(2^8) con el polinomio 0x11B */
const xtime = (a: number): number => ((a << 1) ^ (a & 0x80 ? 0x1b : 0)) & 0xff

/** Multiplicación general en GF(2^8) */
function gmul(a: number, b: number): number {
  let p = 0
  for (let i = 0; i < 8; i++) {
    if (b & 1) p ^= a
    a = xtime(a)
    b >>= 1
  }
  return p
}

const rotl8 = (x: number, n: number) => ((x << n) | (x >> (8 - n))) & 0xff

function buildSbox(): Uint8Array {
  const sbox = new Uint8Array(256)
  let p = 1
  let q = 1
  do {
    p = (p ^ ((p << 1) & 0xff) ^ (p & 0x80 ? 0x1b : 0)) & 0xff
    q = (q ^ (q << 1)) & 0xff
    q = (q ^ (q << 2)) & 0xff
    q = (q ^ (q << 4)) & 0xff
    if (q & 0x80) q ^= 0x09
    const x = q ^ rotl8(q, 1) ^ rotl8(q, 2) ^ rotl8(q, 3) ^ rotl8(q, 4)
    sbox[p] = (x ^ 0x63) & 0xff
  } while (p !== 1)
  sbox[0] = 0x63
  return sbox
}

const SBOX = buildSbox()
const INV_SBOX = (() => {
  const inv = new Uint8Array(256)
  SBOX.forEach((v, i) => (inv[v] = i))
  return inv
})()

// El estado es un Uint8Array(16) en orden columna-mayor: byte i -> fila i%4, columna floor(i/4)
function subBytes(s: Uint8Array) {
  for (let i = 0; i < 16; i++) s[i] = SBOX[s[i]]
}
function invSubBytes(s: Uint8Array) {
  for (let i = 0; i < 16; i++) s[i] = INV_SBOX[s[i]]
}

function shiftRows(s: Uint8Array) {
  const t = s.slice()
  for (let r = 1; r < 4; r++) for (let c = 0; c < 4; c++) s[r + 4 * c] = t[r + 4 * ((c + r) % 4)]
}
function invShiftRows(s: Uint8Array) {
  const t = s.slice()
  for (let r = 1; r < 4; r++) for (let c = 0; c < 4; c++) s[r + 4 * ((c + r) % 4)] = t[r + 4 * c]
}

function mixColumns(s: Uint8Array) {
  for (let c = 0; c < 4; c++) {
    const i = 4 * c
    const [a0, a1, a2, a3] = [s[i], s[i + 1], s[i + 2], s[i + 3]]
    const x = (a: number) => xtime(a)
    const y = (a: number) => xtime(a) ^ a
    s[i] = x(a0) ^ y(a1) ^ a2 ^ a3
    s[i + 1] = a0 ^ x(a1) ^ y(a2) ^ a3
    s[i + 2] = a0 ^ a1 ^ x(a2) ^ y(a3)
    s[i + 3] = y(a0) ^ a1 ^ a2 ^ x(a3)
  }
}
function invMixColumns(s: Uint8Array) {
  for (let c = 0; c < 4; c++) {
    const i = 4 * c
    const [a0, a1, a2, a3] = [s[i], s[i + 1], s[i + 2], s[i + 3]]
    s[i] = gmul(a0, 14) ^ gmul(a1, 11) ^ gmul(a2, 13) ^ gmul(a3, 9)
    s[i + 1] = gmul(a0, 9) ^ gmul(a1, 14) ^ gmul(a2, 11) ^ gmul(a3, 13)
    s[i + 2] = gmul(a0, 13) ^ gmul(a1, 9) ^ gmul(a2, 14) ^ gmul(a3, 11)
    s[i + 3] = gmul(a0, 11) ^ gmul(a1, 13) ^ gmul(a2, 9) ^ gmul(a3, 14)
  }
}

function addRoundKey(s: Uint8Array, rk: Uint8Array, round: number) {
  for (let i = 0; i < 16; i++) s[i] ^= rk[16 * round + i]
}

function keyExpansion(key: Uint8Array) {
  const Nk = key.length / 4
  if (![4, 6, 8].includes(Nk)) throw new Error('La clave debe ser de 16, 24 o 32 bytes')
  const Nr = Nk + 6
  const total = 4 * (Nr + 1)
  const w = new Uint8Array(total * 4)
  w.set(key)

  let rcon = 1
  for (let i = Nk; i < total; i++) {
    let t = w.slice(4 * (i - 1), 4 * i)
    if (i % Nk === 0) {
      t = Uint8Array.of(SBOX[t[1]] ^ rcon, SBOX[t[2]], SBOX[t[3]], SBOX[t[0]])
      rcon = xtime(rcon)
    } else if (Nk > 6 && i % Nk === 4) {
      t = t.map(b => SBOX[b])
    }
    for (let j = 0; j < 4; j++) w[4 * i + j] = w[4 * (i - Nk) + j] ^ t[j]
  }
  return { roundKeys: w, Nr }
}

export const AES: BlockCipher = {
  id: 'aes',
  label: 'AES (128/192/256)',
  blockSize: 16,
  keySizes: [16, 24, 32],

  encryptBlock(block, key) {
    if (block.length !== 16) throw new Error('AES: el bloque debe ser de 16 bytes (32 hex)')
    const { roundKeys, Nr } = keyExpansion(key)
    const s = block.slice()
    addRoundKey(s, roundKeys, 0)
    for (let r = 1; r < Nr; r++) {
      subBytes(s)
      shiftRows(s)
      mixColumns(s)
      addRoundKey(s, roundKeys, r)
    }
    subBytes(s)
    shiftRows(s)
    addRoundKey(s, roundKeys, Nr)
    return s
  },

  decryptBlock(block, key) {
    if (block.length !== 16) throw new Error('AES: el bloque debe ser de 16 bytes (32 hex)')
    const { roundKeys, Nr } = keyExpansion(key)
    const s = block.slice()
    addRoundKey(s, roundKeys, Nr)
    for (let r = Nr - 1; r >= 1; r--) {
      invShiftRows(s)
      invSubBytes(s)
      addRoundKey(s, roundKeys, r)
      invMixColumns(s)
    }
    invShiftRows(s)
    invSubBytes(s)
    addRoundKey(s, roundKeys, 0)
    return s
  },
}

const SBOX4 = [0x9, 0x4, 0xa, 0xb, 0xd, 0x1, 0x8, 0x5, 0x6, 0x2, 0x0, 0x3, 0xc, 0xe, 0xf, 0x7]
const INV4 = (() => {
  const inv = new Array<number>(16)
  SBOX4.forEach((v, i) => (inv[v] = i))
  return inv
})()

/** Multiplicación en GF(2^4) con x^4 + x + 1 (0x13) */
function gmul4(a: number, b: number): number {
  let p = 0
  for (let i = 0; i < 4; i++) {
    if (b & 1) p ^= a
    a <<= 1
    if (a & 0x10) a ^= 0x13
    b >>= 1
  }
  return p
}

type Nibs = number[]
const toNibs = (b: Uint8Array): Nibs => [b[0] >> 4, b[0] & 0xf, b[1] >> 4, b[1] & 0xf]
const fromNibs = (n: Nibs) => Uint8Array.of((n[0] << 4) | n[1], (n[2] << 4) | n[3])

const xorNibs = (a: Nibs, b: Nibs): Nibs => a.map((v, i) => v ^ b[i])
const subNib = (s: Nibs, box: number[]): Nibs => s.map(n => box[n])
const shiftRows4 = (s: Nibs): Nibs => [s[0], s[3], s[2], s[1]]

function mixColumns4(s: Nibs, [a, b]: [number, number]): Nibs {
  return [
    gmul4(a, s[0]) ^ gmul4(b, s[1]),
    gmul4(b, s[0]) ^ gmul4(a, s[1]),
    gmul4(a, s[2]) ^ gmul4(b, s[3]),
    gmul4(b, s[2]) ^ gmul4(a, s[3]),
  ]
}

const rotNib = (b: number) => ((b & 0xf) << 4) | (b >> 4)
const subNibByte = (b: number) => (SBOX4[b >> 4] << 4) | SBOX4[b & 0xf]

function expandKey4(key: Uint8Array): Nibs[] {
  const w0 = key[0]
  const w1 = key[1]
  const w2 = w0 ^ 0x80 ^ subNibByte(rotNib(w1))
  const w3 = w2 ^ w1
  const w4 = w2 ^ 0x30 ^ subNibByte(rotNib(w3))
  const w5 = w4 ^ w3
  return [toNibs(Uint8Array.of(w0, w1)), toNibs(Uint8Array.of(w2, w3)), toNibs(Uint8Array.of(w4, w5))]
}

export const SAES: BlockCipher = {
  id: 'saes',
  label: 'S-AES (didáctico)',
  blockSize: 2,
  keySizes: [2],

  encryptBlock(block, key) {
    if (block.length !== 2 || key.length !== 2) throw new Error('S-AES: bloque y clave de 2 bytes (4 hex)')
    const k = expandKey4(key)
    let s = xorNibs(toNibs(block), k[0])
    s = xorNibs(mixColumns4(shiftRows4(subNib(s, SBOX4)), [1, 4]), k[1])
    s = xorNibs(shiftRows4(subNib(s, SBOX4)), k[2])
    return fromNibs(s)
  },

  decryptBlock(block, key) {
    if (block.length !== 2 || key.length !== 2) throw new Error('S-AES: bloque y clave de 2 bytes (4 hex)')
    const k = expandKey4(key)
    let s = xorNibs(toNibs(block), k[2])
    s = subNib(shiftRows4(s), INV4)
    s = mixColumns4(xorNibs(s, k[1]), [9, 2])
    s = xorNibs(subNib(shiftRows4(s), INV4), k[0])
    return fromNibs(s)
  },
}

export const CIPHERS: Record<BlockCipher['id'], BlockCipher> = { saes: SAES, aes: AES }

export function pad(d: Uint8Array, bs: number): Uint8Array {
  const n = bs - (d.length % bs)
  const out = new Uint8Array(d.length + n)
  out.set(d)
  out.fill(n, d.length)
  return out
}

export function unpad(d: Uint8Array): Uint8Array {
  const n = d[d.length - 1]
  if (!n || n > d.length) throw new Error('Padding inválido')
  return d.slice(0, d.length - n)
}

export function ecbEncrypt(c: BlockCipher, data: Uint8Array, key: Uint8Array) {
  const p = pad(data, c.blockSize)
  const out = new Uint8Array(p.length)
  for (let i = 0; i < p.length; i += c.blockSize) out.set(c.encryptBlock(p.slice(i, i + c.blockSize), key), i)
  return out
}

export function ecbDecrypt(c: BlockCipher, data: Uint8Array, key: Uint8Array) {
  const out = new Uint8Array(data.length)
  for (let i = 0; i < data.length; i += c.blockSize) out.set(c.decryptBlock(data.slice(i, i + c.blockSize), key), i)
  return unpad(out)
}

export function cbcEncrypt(c: BlockCipher, data: Uint8Array, key: Uint8Array, iv: Uint8Array) {
  const p = pad(data, c.blockSize)
  const out = new Uint8Array(p.length)
  let prev = iv
  for (let i = 0; i < p.length; i += c.blockSize) {
    const x = p.slice(i, i + c.blockSize).map((b, j) => b ^ prev[j])
    prev = c.encryptBlock(x, key)
    out.set(prev, i)
  }
  return out
}

export function cbcDecrypt(c: BlockCipher, data: Uint8Array, key: Uint8Array, iv: Uint8Array) {
  const out = new Uint8Array(data.length)
  let prev = iv
  for (let i = 0; i < data.length; i += c.blockSize) {
    const blk = data.slice(i, i + c.blockSize)
    out.set(c.decryptBlock(blk, key).map((b, j) => b ^ prev[j]), i)
    prev = blk
  }
  return unpad(out)
}