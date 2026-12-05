import { useState } from 'react'
import { bytesToHex, hexToBytes, AES } from '../../components/utils-aes'

const DEFAULTS = {
    block: '00112233445566778899aabbccddeeff',
    key: '000102030405060708090a0b0c0d0e0f',
}

function AesEncoder() {
    const [block, setBlock] = useState(DEFAULTS.block)
    const [key, setKey] = useState(DEFAULTS.key)
    const [out, setOut] = useState('')
    const [error, setError] = useState('')

    const run = (mode: 'enc' | 'dec') => {
        try {
            setError('')
            const blockBytes = hexToBytes(block)
            const keyBytes = hexToBytes(key)

            if (blockBytes.length !== AES.blockSize) {
                throw new Error(`The block must have ${AES.blockSize * 2} hexadecimal characters`)
            }
            if (!AES.keySizes.includes(keyBytes.length)) {
                throw new Error(`Invalid key: ${AES.keySizes.map(size => size * 2).join(' / ')} hexadecimal characters`)
            }

            setOut(bytesToHex(mode === 'enc'
                ? AES.encryptBlock(blockBytes, keyBytes)
                : AES.decryptBlock(blockBytes, keyBytes)))
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : 'Could not process the block')
        }
    }

    const field = 'w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono'

    return (
        <div className="w-full max-w-5xl mx-auto p-4 md:p-6 mt-4">
            <div className="bg-white dark:bg-gray-800 shadow-xl rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 transition-colors duration-300">
                <div className="bg-gray-900 dark:bg-slate-900 text-white px-6 py-4">
                    <strong className="text-lg tracking-wide font-extrabold">Standard AES</strong>
                </div>
                <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/80 border-t border-gray-200 dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400">
                    Encrypt or decrypt a 128-bit block with AES-128, AES-192 or AES-256.
                </div>
                <div className="px-6 py-5 bg-gray-50 dark:bg-gray-800/80 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex flex-col md:flex-row gap-6">
                        <div className="flex-1 flex flex-col gap-2">
                            <label htmlFor="aes-block" className="text-sm font-bold tracking-wider uppercase text-gray-500 dark:text-gray-400">
                                Block (32 hexadecimal characters)
                            </label>
                            <input
                                id="aes-block"
                                type="text"
                                value={block}
                                onChange={event => setBlock(event.target.value)}
                                className={field}
                            />
                        </div>
                        <div className="flex-1 flex flex-col gap-2">
                            <label htmlFor="aes-key" className="text-sm font-bold tracking-wider uppercase text-gray-500 dark:text-gray-400">
                                Key (32 / 48 / 64 hexadecimal characters)
                            </label>
                            <input
                                id="aes-key"
                                type="text"
                                value={key}
                                onChange={event => setKey(event.target.value)}
                                className={field}
                            />
                        </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 mt-6">
                        <button
                            type="button"
                            onClick={() => run('enc')}
                            className="w-full sm:w-max px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-md"
                        >
                            Encrypt
                        </button>
                        <button
                            type="button"
                            onClick={() => run('dec')}
                            className="w-full sm:w-max px-6 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-medium transition-colors shadow-md"
                        >
                            Decrypt
                        </button>
                    </div>
                    {error && (
                        <p role="alert" className="mt-4 text-sm font-semibold text-red-600 dark:text-red-400">
                            {error}
                        </p>
                    )}
                    {out && (
                        <div className="w-full p-4 mt-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-400 shadow-sm">
                            <span className="break-all font-mono">
                                <strong className="mr-2">Result:</strong>{out}
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default AesEncoder