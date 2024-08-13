var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import supabase from "../db/supabase.js";
import { generateUuid } from "../../utils/uuid.js";
export default class PdfService {
    setBasicMetadata(file, file_id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const id = generateUuid();
                const { data, error } = yield supabase
                    .getClient()
                    .from("file_data")
                    .insert([
                    {
                        id,
                        file_id: file_id,
                        title: file.title || null,
                        authors: file.authors || null,
                        publication_date: file.publication_date || null,
                        number_of_pages: file.number_of_pages || null,
                        file_size: file.file_size || null,
                        upload_date: new Date().toISOString(),
                    },
                ]);
                if (error) {
                    throw error;
                }
                return { success: true, data };
            }
            catch (error) {
                return { success: false, error: error.message };
            }
        });
    }
}
