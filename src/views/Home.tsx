
import { Link } from "react-router-dom"

const tools = [
    { title: "Binary translate", description: "Text to binary and back.", href: "/binarytranslate" },
    { title: "Binary conversion", description: "Convert between numeric representations.", href: "/binaryconversion" },
    { title: "Caesar Encoder", description: "Shift text through the alphabet.", href: "/caesarencoder" },
    { title: "XOR Logic", description: "Encode text with a custom key.", href: "/xorlogic" },
    { title: "Key pair", description: "Generate RSA public and private keys.", href: "/keypair" },
    { title: "AES Encoder", description: "Experiment with AES encryption.", href: "/aes" },
    { title: "Key pair starter", description: "Try RSA with fixed keys.", href: "/keypairfixed" },
    { title: "AES starter", description: "Explore AES with a fixed state.", href: "/aesfixed" },
]

export default function Home() {
    return (
        <div className="min-h-[calc(100vh-4rem)] bg-gray-50 text-gray-800 transition-colors duration-300 dark:bg-gray-900 dark:text-gray-100">
            <main className="mx-auto max-w-7xl px-6 py-12 md:px-8 md:py-16">
                <section className="py-10">
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Available tools</h2>
                        <Link
                            to="/cipherstacking"
                            className="text-sm font-bold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                        >
                            Cipher stacking
                        </Link>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {tools.map((tool) => (
                            <Link
                                key={tool.href}
                                to={tool.href}
                                className="group rounded-xl border border-gray-200 bg-white p-5 transition-colors hover:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-blue-400"
                            >
                                <h3 className="font-bold text-gray-900 group-hover:text-blue-600 dark:text-gray-100 dark:group-hover:text-blue-400">
                                    {tool.title}
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
                                    {tool.description}
                                </p>
                            </Link>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    )
}