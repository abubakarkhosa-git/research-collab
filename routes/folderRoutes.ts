import { Router } from 'express'
import folderController from '../controllers/folder/folderController'

const router = Router()

router.post('/', folderController.createFolder)
router.get('/:userId/', folderController.getFolderContents)
router.get('/:userId/:folderId', folderController.getFolderContents)

export default router
