import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";
const { GEMINI_API_KEY_SECRET } = dotenv.configDotenv()
    .parsed;
class GeminiClient {
    constructor() {
        if (!GeminiClient.instance) {
            const genAI = new GoogleGenerativeAI(GEMINI_API_KEY_SECRET);
            this.model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            GeminiClient.instance = this;
        }
        return GeminiClient.instance;
    }
    getModel() {
        return this.model;
    }
}
const instance = new GeminiClient();
Object.freeze(instance);
export default instance;
