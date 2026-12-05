import { Routes, Route } from 'react-router-dom'
import BinaryTranslate from "../views/extras/BinaryTranslate"
import BinaryConversion from "../views/extras/BinaryConversion"
import CaesarEncoder from "../views/ciphers/CaesarEncoder"
import XorLogic from "../views/ciphers/XorLogic"
import KeypairEncoder from "../views/ciphers/KeypairEncoder"
import CipherStacking from "../views/ciphers/CipherStacking"
import AesEncoder from '../views/ciphers/AesEncoder'
import EnigmaEncoder from '../views/ciphers/EnigmaEncoder'
import KeypairStarter from "../views/starters/KeypairStarter"
import AesStarter from "../views/starters/AesStarter"
import Home from "../views/Home"

function RoutesTs() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/binarytranslate" element={<BinaryTranslate />} />
            <Route path="/binaryconversion" element={<BinaryConversion />} />
            <Route path="/caesarencoder" element={<CaesarEncoder />} />
            <Route path="/xorlogic" element={<XorLogic />} />
            <Route path="/keypair" element={<KeypairEncoder />} />
            <Route path="/enigma" element={<EnigmaEncoder />} />
            <Route path="/cipherstacking" element={<CipherStacking />} />
            <Route path="/keypairfixed" element={<KeypairStarter />} />
            <Route path="/aesfixed" element={<AesStarter />} />
            <Route path="/aes" element={<AesEncoder />} />
        </Routes>
    )
}

export default RoutesTs