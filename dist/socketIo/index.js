"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.socketUse = void 0;
const getNotes_1 = require("./getNotes");
const socketUse = (io) => {
    io.on("connection", (client) => {
        console.log("A user connected");
        client.on("send_message", (data) => {
            io.emit("receive_message", data);
        });
        client.on("send_update_notes", (data) => {
            const { room, notes, shareLink } = JSON.parse(data);
            (0, getNotes_1.updateNotes)(io, client, { room, notes, shareLink });
        });
        client.on("joinRoom", room => {
            (0, getNotes_1.joinRoom)(io, client, { room });
        });
        client.on("leaveRoom", (room) => {
            client.leave(room);
            console.log(`A user left room: ${room}`);
        });
        client.on("disconnect", () => {
            console.log("User disconnected");
        });
    });
};
exports.socketUse = socketUse;
