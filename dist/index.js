"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = void 0;
const express_1 = __importDefault(require("express"));
const body_parser_1 = __importDefault(require("body-parser"));
const cors_1 = __importDefault(require("cors"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const folderRoutes_1 = __importDefault(require("./routes/folderRoutes"));
const fileRoutes_1 = __importDefault(require("./routes/fileRoutes"));
const teamRoutes_1 = __importDefault(require("./routes/teamRoutes"));
const subscription_1 = __importDefault(require("./routes/subscription"));
const favoritesRoutes_1 = __importDefault(require("./routes/favoritesRoutes"));
const tagsRoutes_1 = __importDefault(require("./routes/tagsRoutes"));
const organizationRoutes_1 = __importDefault(require("./routes/organizationRoutes"));
const crone_1 = require("./utils/crone");
const userRoutes_1 = __importDefault(require("./routes/userRoutes"));
const port = process.env.PORT || 5000;
const pdfRoutes_1 = __importDefault(require("./routes/pdfRoutes"));
const socketIo_1 = require("./socketIo");
const config_1 = require("./config");
const app = (0, express_1.default)();
const server = http_1.default.createServer(app);
exports.io = new socket_io_1.Server(server, {
    cors: {
        origin: config_1.config.socketClientUrl,
        methods: ["GET", "POST"],
        credentials: true
    },
});
app.use((0, cors_1.default)({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PATCH", "DELETE", "PUT"],
    credentials: true
}));
app.use(body_parser_1.default.json());
app.use("/api/v1/users", userRoutes_1.default);
app.use('/api/files', fileRoutes_1.default);
app.use('/api/v1/team', teamRoutes_1.default);
app.use('/api/v1/stipe', subscription_1.default);
app.use('/api/v1/organization', organizationRoutes_1.default);
app.use('/api/folders', folderRoutes_1.default);
app.use('/api/pdf', pdfRoutes_1.default);
app.use('/api/favorites', favoritesRoutes_1.default);
app.use('/api/tags', tagsRoutes_1.default);
app.get('/api/', (req, res) => {
    res.send('default root path');
});
(0, socketIo_1.socketUse)(exports.io);
server.listen(port, () => {
    (0, crone_1.subscribeCronJob)();
    console.log(`Server is running on port ${port}`);
});
