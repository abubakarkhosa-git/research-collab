import express, { Request, Response } from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import folderRoutes from './routes/folderRoutes';
import fileRoutes from './routes/fileRoutes';
import pdfRoutes from './routes/pdfRoutes';

const app = express();
const server = http.createServer(app);

const io = new SocketIOServer(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true 
  },
});
app.use(cors({
  origin: "http://localhost:3000",
  methods: ["GET", "POST"],
  credentials: true 
}));
app.use(bodyParser.json());

app.use('/api/folders', folderRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/pdf', pdfRoutes);

app.get('/api/', (req: Request, res: Response) => {
  res.send('default root path');
});

io.on("connection", (client) => {
  console.log("A user connected");

  client.on("send_message", (data) => {
    io.emit("receive_message", data);
  });

  client.on("disconnect", () => {
    console.log("User disconnected");
  });
});

const port = process.env.PORT || 5000;
server.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});