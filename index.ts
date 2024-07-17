import express, { Request, Response } from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import folderRoutes from './routes/folderRoutes';
import fileRoutes from './routes/fileRoutes';
import pdfRoutes from './routes/pdfRoutes';

const server = require("http").createServer();

const io = require("socket.io")(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});
io.on("connection", (client:any) => {
    client.on("send_message", (data:any) => {
      // Broadcast to all users
      io.sockets.emit("receive_message", data);
    });
  });
const port = 3001;
let corsOptions = {
    origin: '*',
    optionsSuccessStatus: 200 // some legacy browsers (IE11, various SmartTVs) choke on 204
}

const app = express();

app.use(cors(corsOptions));
app.use(bodyParser.json());
app.use('/api/folders',folderRoutes);
app.use('/api/files',fileRoutes);
app.use('/api/pdf',pdfRoutes);

app.get('/api/', (req: Request, res: Response) => {
    res.send('default root path')
});


app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})