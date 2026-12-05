import { useState } from "react"
import { caesarCipher, caesarDecipher } from "../../components/utils"
 
function CaesarEncoder() {
    const [isDecipher, setIsDecipher] = useState(false)
    const [shift, setShift] = useState(0)
    const [inputText, setInputText] = useState("")
    const [outputText, setOutputText] = useState("")
    const [submitted, setSubmitted] = useState(false)
    const [shiftError, setShiftError] = useState<string | null>(null)
 
    const options = Array.from({ length: 26 }, (_, i) => i + 1)
 
    const handleModeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setIsDecipher(Number(e.target.value) === 2)
        setShift(0)
        setInputText("")
        setOutputText("")
        setSubmitted(false)
        setShiftError(null)
    }
 
    const handleShiftChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const v = Number(e.target.value)
        setShift(v)
        if (v !== 0) setShiftError(null)
    }
 
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitted(true)
 
        if (shift === 0) {
            setShiftError("select other number to do the replacement")
            return
        }
        if (inputText === "") return
 
        setShiftError(null)
        const result = isDecipher ? caesarDecipher(inputText, shift) : caesarCipher(inputText, shift)
        setOutputText(String(result))
    }
 
    const emptyInput = submitted && inputText === ""
 
    return (
        <div className="w-full max-w-5xl mx-auto p-4 md:p-6 mt-4">
            <div className="bg-white dark:bg-gray-800 shadow-xl rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 transition-colors duration-300">
                <div className="bg-gray-900 dark:bg-black text-white px-6 py-4">
                    <strong className="text-lg tracking-wide font-extrabold">
                        Caesar {isDecipher ? "Decipher" : "Cipher"}
                    </strong>
                </div>
 
                <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/80 border-t border-gray-200 dark:border-gray-700 text-center text-gray-500 dark:text-gray-400 text-sm">
                    <div className="flex flex-col md:flex-row gap-8">
                        <div className="flex-1 flex flex-col gap-4">
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-bold tracking-wider uppercase text-gray-500 dark:text-gray-400">
                                    State of cipher
                                </label>
                                <select
                                    defaultValue="1"
                                    onChange={handleModeChange}
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-blue-500 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 transition-all"
                                >
                                    <option value="1">Cipher</option>
                                    <option value="2">Decipher</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
 
                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="px-6 py-4 bg-gray-50 dark:bg-gray-800/80 border-t border-gray-200 dark:border-gray-700 text-center text-gray-500 dark:text-gray-400 text-sm"
                >
                    <div className="flex flex-col md:flex-row gap-8">
                        <div className="flex-1 flex flex-col gap-4">
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-bold tracking-wider uppercase text-gray-500 dark:text-gray-400">
                                    {isDecipher ? "Encrypted message" : "Original message"}
                                </label>
                                <input
                                    type="text"
                                    placeholder="Enter text"
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    className={`w-full px-4 py-2 rounded-lg border ${
                                        emptyInput
                                            ? "border-red-500 focus:ring-red-500"
                                            : "border-gray-300 dark:border-gray-600 focus:ring-blue-500"
                                    } bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 transition-all`}
                                />
                                {emptyInput && (
                                    <span className="text-red-500 text-xs font-semibold text-left">insert any text</span>
                                )}
                            </div>
                        </div>
                        <div className="flex-1 flex flex-col gap-4">
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-bold tracking-wider uppercase text-gray-500 dark:text-gray-400">
                                    Replacement
                                </label>
                                <select
                                    value={shift}
                                    onChange={handleShiftChange}
                                    className={`w-full px-4 py-2 rounded-lg border ${
                                        shiftError
                                            ? "border-red-500 focus:ring-red-500"
                                            : "border-gray-300 dark:border-gray-600 focus:ring-blue-500"
                                    } bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 transition-all`}
                                >
                                    <option value={0}>0</option>
                                    {options.map((option) => (
                                        <option key={option} value={option}>{option}</option>
                                    ))}
                                </select>
                                {shiftError && (
                                    <span className="text-red-500 text-xs font-semibold text-left">{shiftError}</span>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="flex mt-4">
                        <button
                            type="submit"
                            className={`w-full md:w-max px-6 py-2 ${
                                isDecipher ? "bg-amber-500 hover:bg-amber-600" : "bg-blue-600 hover:bg-blue-700"
                            } text-white rounded-lg font-medium transition-colors shadow-md`}
                        >
                            {isDecipher ? "decipher" : "encrypt"}
                        </button>
                    </div>
                </form>
 
                {outputText && (
                    <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/80 border-t border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 text-sm">
                        <div className="w-full p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-400 flex items-center shadow-sm">
                            <span className="break-all">
                                <strong className="mr-2">Result: {outputText}</strong>
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
 
export default CaesarEncoder
 