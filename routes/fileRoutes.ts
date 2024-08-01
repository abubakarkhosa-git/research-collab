import express from "express";

import fileController from "../controllers/file/fileController.ts";

const router = express.Router();

router.get('/move', fileController.moveFile);
router.get('/copy', fileController.copyFile);
router.get('/', fileController.downloadFile);
router.post('/', fileController.uploadFile);
router.delete('/', fileController.deleteFile);


export default router;