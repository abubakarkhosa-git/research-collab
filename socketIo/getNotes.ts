import { Server as SocketIOServer, Socket } from 'socket.io';
import supabase from "../services/db/supabase";


export const getNotes = async (io: SocketIOServer, client: Socket, { room }: { room: string }) => {
   try {

      client.join(room);
      const data = await supabase.getClient().from('files')
      if (data) {
         console.log("data", data);
      }
      client.emit('receive_notes', { room, data }); 

      console.log(`User with ID: ${client.id} joined room: ${room}`);
   } catch (error) {
      console.error('Error fetching notes:', error);
      client.emit('error', { message: 'Failed to fetch notes' });
   }
};