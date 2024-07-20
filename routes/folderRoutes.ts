import { Router } from 'express'
import folderController from '../controllers/folder/folderController'

const router = Router()

router.get('/:folderId', folderController.getFolderContents)

export default router
