export const ROTOR_IDS = ['I', 'II', 'III', 'IV', 'V'] as const
export type RotorId = (typeof ROTOR_IDS)[number]

export const REFLECTOR_IDS = ['B', 'C'] as const
export type ReflectorId = (typeof REFLECTOR_IDS)[number]

const ROTORS: Record<RotorId, { wiring: string; notch: string }> = {
    I: { wiring: 'EKMFLGDQVZNTOWYHXUSPAIBRCJ', notch: 'Q' },
    II: { wiring: 'AJDKSIRUXBLHWTMCQGZNPYFVOE', notch: 'E' },
    III: { wiring: 'BDFHJLCPRTXVZNYEIWGAKMUSQO', notch: 'V' },
    IV: { wiring: 'ESOVPZJAYQUIRHXLNFTGKDCMWB', notch: 'J' },
    V: { wiring: 'VZBRGITYUPSDNHLXAWMJQOFECK', notch: 'Z' },
}

const REFLECTORS: Record<ReflectorId, string> = {
    B: 'YRUHQSLDPXNGOKMIEBFZCWVJAT',
    C: 'FVPJIAOYEDRZXWGCTKUQSBNMHL',
}

export type Triple = [number, number, number]

export interface EnigmaConfig {
    rotors: [RotorId, RotorId, RotorId]
    positions: Triple
    rings: Triple
    reflector: ReflectorId
    plugboard: string
}

export interface TraceStep {
    label: string
    letter: string
}

export interface EnigmaResult {
    output: string
    finalPositions: Triple
    lastTrace: TraceStep[]
}

const toIdx = (ch: string) => ch.charCodeAt(0) - 65
const toChr = (n: number) => String.fromCharCode(65 + n)
const mod26 = (n: number) => ((n % 26) + 26) % 26

const FORWARD = Object.fromEntries(
    ROTOR_IDS.map(id => [id, Array.from(ROTORS[id].wiring, toIdx)]),
) as Record<RotorId, number[]>

const BACKWARD = Object.fromEntries(
    ROTOR_IDS.map(id => {
        const inv = new Array<number>(26)
        FORWARD[id].forEach((v, i) => (inv[v] = i))
        return [id, inv]
    }),
) as Record<RotorId, number[]>

const REFLECT = Object.fromEntries(
    REFLECTOR_IDS.map(id => [id, Array.from(REFLECTORS[id], toIdx)]),
) as Record<ReflectorId, number[]>

export const letterOf = toChr

export function parsePlugboard(text: string): { map: number[]; error?: string } {
    const map = Array.from({ length: 26 }, (_, i) => i)
    const pairs = text.toUpperCase().split(/[\s,]+/).filter(Boolean)
    const used = new Set<string>()

    if (pairs.length > 13) return { map, error: 'Máximo 13 pares' }

    for (const p of pairs) {
        if (!/^[A-Z]{2}$/.test(p)) return { map, error: `Par inválido: "${p}" (usa 2 letras)` }
        if (p[0] === p[1]) return { map, error: `No se puede conectar ${p[0]} consigo misma` }
        for (const ch of p) {
            if (used.has(ch)) return { map, error: `La letra ${ch} se repite` }
            used.add(ch)
        }
        map[toIdx(p[0])] = toIdx(p[1])
        map[toIdx(p[1])] = toIdx(p[0])
    }
    return { map }
}

function passRotor(c: number, id: RotorId, pos: number, ring: number, forward: boolean) {
    const shift = pos - ring
    const x = mod26(c + shift)
    const y = forward ? FORWARD[id][x] : BACKWARD[id][x]
    return mod26(y - shift)
}

/**
 * Procesa un texto con la Enigma. Es recíproca: con la misma configuración
 * inicial, cifrar y descifrar son la misma operación.
 * Solo se transforman las letras A-Z (se pasa a mayúsculas); el resto se conserva
 * salvo que 'keepOthers' sea false.
 */
export function enigmaProcess(text: string, cfg: EnigmaConfig, keepOthers = true): EnigmaResult {
    const { map: plug, error } = parsePlugboard(cfg.plugboard)
    if (error) throw new Error(error)

    const pos: Triple = [...cfg.positions]
    const [idL, idM, idR] = cfg.rotors
    const notchM = toIdx(ROTORS[idM].notch)
    const notchR = toIdx(ROTORS[idR].notch)
    const out: string[] = []
    let lastTrace: TraceStep[] = []

    for (const raw of text.toUpperCase()) {
        if (!/[A-Z]/.test(raw)) {
            if (keepOthers) out.push(raw)
            continue
        }
        if (pos[1] === notchM) {
            pos[0] = mod26(pos[0] + 1)
            pos[1] = mod26(pos[1] + 1)
        } else if (pos[2] === notchR) {
            pos[1] = mod26(pos[1] + 1)
        }
        pos[2] = mod26(pos[2] + 1)

        const trace: TraceStep[] = [{ label: 'Entrada', letter: raw }]
        let c = toIdx(raw)
        const step = (label: string, v: number) => {
            c = v
            trace.push({ label, letter: toChr(c) })
        }

        step('Tablero', plug[c])
        step(`Rotor ${idR} →`, passRotor(c, idR, pos[2], cfg.rings[2], true))
        step(`Rotor ${idM} →`, passRotor(c, idM, pos[1], cfg.rings[1], true))
        step(`Rotor ${idL} →`, passRotor(c, idL, pos[0], cfg.rings[0], true))
        step(`Reflector ${cfg.reflector}`, REFLECT[cfg.reflector][c])
        step(`Rotor ${idL} ←`, passRotor(c, idL, pos[0], cfg.rings[0], false))
        step(`Rotor ${idM} ←`, passRotor(c, idM, pos[1], cfg.rings[1], false))
        step(`Rotor ${idR} ←`, passRotor(c, idR, pos[2], cfg.rings[2], false))
        step('Tablero', plug[c])

        out.push(toChr(c))
        lastTrace = trace
    }

    return { output: out.join(''), finalPositions: pos, lastTrace }
}

export const groupLetters = (s: string, size = 5) =>
    s.replace(/[^A-Z]/g, '').replace(new RegExp(`(.{${size}})(?=.)`, 'g'), '$1 ')