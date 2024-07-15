import express from "express";

import fileController from "@controllers/file/fileController";
import multer from "multer";

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.get('/', fileController.downloadFile);
router.post('/', upload.single('file') , fileController.uploadFile);
router.delete('/', fileController.deleteFile);
router.get('/move', fileController.moveFile);
router.get('/copy', fileController.copyFile);



export default router;