import { Server as SocketIOServer } from 'socket.io';

export const socketUse = (io: SocketIOServer) => {
  io.on("connection", (client) => {
    console.log("A user connected");

    client.on("send_message", (data) => {
      console.log("send_message", data);
      io.emit("receive_message", data);
    });

    client.on("send_update_notes", (data) => {
      console.log("send_update_notes", data,);
      io.emit("receive_message", data);
    });

    client.on("disconnect", () => {
      console.log("User disconnected");
    });
  });
};
