var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import gemini from "../../services/ai/gemini.js";
import { metadataDefaultTemplate } from "./aiTemplates.js";
import { getPdfBasicInfo } from "../getPdfBasicInfo.js";
import { createPrompt } from "./createPrompt.js";
// TODO Replace with the correct types
export function getPDFMetadataAI(dataBuffer) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const { text, pageNumbers } = yield getPdfBasicInfo(dataBuffer);
            let data = yield gemini
                .getModel()
                .generateContent(createPrompt(metadataDefaultTemplate, text));
            const response = data.response.text();
            const cleanedJsonString = response
                .trim()
                .replace(/^```json/, "")
                .replace(/```$/, "")
                .trim();
            const jsonEndIndex = cleanedJsonString.indexOf("```");
            const jsonString = jsonEndIndex !== -1
                ? cleanedJsonString.substring(0, jsonEndIndex).trim()
                : cleanedJsonString;
            const parsedDocument = JSON.parse(jsonString);
            parsedDocument["Basic Information"]["Number Of Pages"] = pageNumbers;
            return parsedDocument["Basic Information"]; // TMP SOLUTION JUST TO CHECK
        }
        catch (error) {
            throw error;
        }
    });
}
