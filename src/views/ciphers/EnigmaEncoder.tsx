import { useMemo, useState } from "react"
import {
    REFLECTOR_IDS,
    ROTOR_IDS,
    enigmaProcess,
    groupLetters,
    letterOf,
    parsePlugboard,
    type EnigmaConfig,
    type ReflectorId,
    type RotorId,
    type Triple,
} from "../../components/utils-enigma"

const SLOT_NAMES = ["Left", "Middle", "Right"] as const

const labelCls = "text-sm font-bold tracking-wider uppercase text-gray-500 dark:text-gray-400"
const inputCls =
    "w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
const sectionCls =
    "px-6 py-4 bg-gray-50 dark:bg-gray-800/80 border-t border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 text-sm"
const arrowCls =
    "w-10 h-7 rounded-md bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-xs hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"

const mod26 = (n: number) => ((n % 26) + 26) % 26

function Spinner({ title, value, onUp, onDown, accent }: {
    title: string
    value: number
    onUp: () => void
    onDown: () => void
    accent?: boolean
}) {
    return (
        <div className="flex flex-col items-center gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">{title}</span>
            <button onClick={onUp} className={arrowCls}>▲</button>
            <span
                className={`w-12 h-12 flex items-center justify-center rounded-lg font-mono text-2xl border ${accent
                        ? "bg-gray-900 dark:bg-black text-amber-300 border-gray-900 dark:border-black"
                        : "bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600"
                    }`}
            >
                {letterOf(value)}
            </span>
            <button onClick={onDown} className={arrowCls}>▼</button>
        </div>
    )
}

function EnigmaEncoder() {
    const [rotors, setRotors] = useState<[RotorId, RotorId, RotorId]>(["I", "II", "III"])
    const [positions, setPositions] = useState<Triple>([0, 0, 0])
    const [rings, setRings] = useState<Triple>([0, 0, 0])
    const [reflector, setReflector] = useState<ReflectorId>("B")
    const [plugboard, setPlugboard] = useState("")
    const [inputText, setInputText] = useState("")
    const [grouped, setGrouped] = useState(true)
    const [copied, setCopied] = useState(false)

    const plugError = useMemo(() => parsePlugboard(plugboard).error, [plugboard])
    const duplicated = new Set(rotors).size !== 3

    const result = useMemo(() => {
        if (plugError || duplicated) return null
        const cfg: EnigmaConfig = { rotors, positions, rings, reflector, plugboard }
        return enigmaProcess(inputText, cfg)
    }, [inputText, rotors, positions, rings, reflector, plugboard, plugError, duplicated])

    const output = result ? (grouped ? groupLetters(result.output) : result.output) : ""

    const bump = (base: Triple, setter: (t: Triple) => void, i: number, delta: number) => {
        const next = [...base] as Triple
        next[i] = mod26(next[i] + delta)
        setter(next)
    }

    const setRotor = (i: number, id: RotorId) => {
        const next = [...rotors] as [RotorId, RotorId, RotorId]
        next[i] = id
        setRotors(next)
    }

    const handleCopy = async () => {
        if (!output) return
        await navigator.clipboard.writeText(output)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
    }

    return (
        <div className="w-full max-w-5xl mx-auto p-4 md:p-6 mt-4">
            <div className="bg-white dark:bg-gray-800 shadow-xl rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 transition-colors duration-300">
                <div className="bg-gray-900 dark:bg-slate-900 text-white px-6 py-4">
                    <strong className="text-lg tracking-wide font-extrabold">Enigma Machine</strong>
                    <p className="text-xs text-gray-400 mt-1">
                        Reciprocal cipher: with the same initial setup, encrypting twice returns the original text.
                    </p>
                </div>
                <div className={sectionCls}>
                    <div className="grid gap-4 md:grid-cols-3">
                        {SLOT_NAMES.map((name, i) => (
                            <div
                                key={name}
                                className="flex flex-col gap-4 p-4 rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900/50"
                            >
                                <div className="flex flex-col gap-2">
                                    <label className={labelCls}>{name} rotor</label>
                                    <select
                                        value={rotors[i]}
                                        onChange={(e) => setRotor(i, e.target.value as RotorId)}
                                        className={inputCls}
                                    >
                                        {ROTOR_IDS.map((id) => (
                                            <option key={id} value={id}>Rotor {id}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex justify-around">
                                    <Spinner
                                        title="Position"
                                        accent
                                        value={positions[i]}
                                        onUp={() => bump(positions, setPositions, i, 1)}
                                        onDown={() => bump(positions, setPositions, i, -1)}
                                    />
                                    <Spinner
                                        title="Ring"
                                        value={rings[i]}
                                        onUp={() => bump(rings, setRings, i, 1)}
                                        onDown={() => bump(rings, setRings, i, -1)}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                    {duplicated && (
                        <div className="mt-4 w-full p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-400 shadow-sm">
                            <strong>Each rotor can only be used once.</strong>
                        </div>
                    )}
                </div>
                <div className={sectionCls}>
                    <div className="flex flex-col md:flex-row gap-8">
                        <div className="flex flex-col gap-2 md:w-48">
                            <label className={labelCls}>Reflector</label>
                            <select
                                value={reflector}
                                onChange={(e) => setReflector(e.target.value as ReflectorId)}
                                className={inputCls}
                            >
                                {REFLECTOR_IDS.map((id) => (
                                    <option key={id} value={id}>Reflector {id}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex-1 flex flex-col gap-2">
                            <label className={labelCls}>Plugboard (pairs separated by space)</label>
                            <input
                                type="text"
                                placeholder="e.g., AB CD EF"
                                value={plugboard}
                                onChange={(e) => setPlugboard(e.target.value)}
                                className={`${inputCls} font-mono uppercase ${plugError ? "!ring-2 !ring-red-500" : ""}`}
                            />
                            {plugError && <span className="text-xs text-red-500">{plugError}</span>}
                        </div>
                    </div>
                </div>
                <div className={sectionCls}>
                    <div className="flex flex-col md:flex-row gap-8">
                        <div className="flex-1 flex flex-col gap-2">
                            <label className={labelCls}>Input message</label>
                            <textarea
                                rows={4}
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                placeholder="input text (A-Z)"
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                            />
                        </div>
                        <div className="flex-1 flex flex-col gap-2">
                            <div className="flex items-center justify-between">
                                <label className={labelCls}>Output message</label>
                                <label className="flex items-center gap-2 text-xs cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={grouped}
                                        onChange={(e) => setGrouped(e.target.checked)}
                                    />
                                    Groups of 5
                                </label>
                            </div>
                            <textarea
                                rows={4}
                                readOnly
                                value={output}
                                placeholder="encrypted / decrypted text"
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 resize-none focus:outline-none font-mono"
                            />
                            <div className="flex items-center justify-between">
                                <span className="text-xs">
                                    Final positions:{" "}
                                    <strong className="font-mono text-gray-700 dark:text-gray-300">
                                        {result ? result.finalPositions.map(letterOf).join(" ") : "—"}
                                    </strong>
                                </span>
                                <button
                                    onClick={handleCopy}
                                    disabled={!output}
                                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:dark:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors shadow-md"
                                >
                                    {copied ? "Copied" : "Copy"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                {result && result.lastTrace.length > 0 && (
                    <div className={sectionCls}>
                        <div className="flex flex-col gap-3">
                            <span className="text-sm font-bold uppercase tracking-wider text-gray-500 border-b border-gray-200 dark:border-gray-700 pb-2">
                                Path of the last letter
                            </span>
                            <ol className="flex flex-wrap items-center gap-2">
                                {result.lastTrace.map((s, i) => (
                                    <li key={i} className="flex items-center gap-2">
                                        <div className="flex flex-col items-center px-3 py-1 rounded-lg bg-white dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800">
                                            <span className="text-[10px] uppercase">{s.label}</span>
                                            <strong className="font-mono text-lg text-indigo-600 dark:text-indigo-400">
                                                {s.letter}
                                            </strong>
                                        </div>
                                        {i < result.lastTrace.length - 1 && <span>→</span>}
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default EnigmaEncoder