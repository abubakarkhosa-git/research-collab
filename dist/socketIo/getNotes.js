"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.joinRoom = exports.updateNotes = void 0;
const supabase_1 = __importDefault(require("../services/db/supabase"));
const updateNotes = (io_1, client_1, _a) => __awaiter(void 0, [io_1, client_1, _a], void 0, function* (io, client, { room, notes, shareLink }) {
    try {
        const { data, error } = yield supabase_1.default.getClient()
            .from('filedocs')
            .update({ note: notes })
            .eq('id', room).select();
        if (data) {
            if (shareLink) {
                io.to(room).emit('receive_message', data[0].note);
            }
            else {
                client.emit("receive_message", data[0].note);
            }
        }
        else {
            console.log("error", error);
        }
    }
    catch (error) {
        console.error('Error fetching notes:', error);
    }
});
exports.updateNotes = updateNotes;
const joinRoom = (io_1, client_1, _a) => __awaiter(void 0, [io_1, client_1, _a], void 0, function* (io, client, { room }) {
    try {
        client.join(room);
        console.log(`User with ID: ${client.id} joined room: ${room}`);
    }
    catch (error) {
        console.error('Error fetching notes:', error);
    }
});
exports.joinRoom = joinRoom;
