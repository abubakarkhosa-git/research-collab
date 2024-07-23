import { Server as SocketIOServer } from 'socket.io';
import{ createClient} from "@supabase/supabase-js"
import dotenv from "dotenv";
import {updateNotes,joinRoom} from "./getNotes"
import {EnvConfig} from "../types/types";

const {SUPABASE_URL, SUPABASE_KEY} = dotenv.configDotenv().parsed as unknown as EnvConfig;

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export const socketUse = (io: SocketIOServer) => {
  io.on("connection", (client) => {
    console.log("A user connected");

    client.on("send_message", (data) => {
      console.log("send_message", data);
      io.emit("receive_message", data);
    });
    
    client.on("send_update_notes", (data) => {
      const {room,notes}=JSON.parse(data)
      updateNotes(io,client,{room,notes})
    });


    client.on("joinRoom", room => {
      console.log("joinRoom",room)
      joinRoom(io,client,{room})
    })
    
    client.on("disconnect", () => {
      console.log("User disconnected");
    });
  });
};
