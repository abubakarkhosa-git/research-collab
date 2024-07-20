import {handleError} from '@utils/erroHandler'
import {Request, Response} from 'express'
import folderServiceClass from '../../services/folder/folderService'
import {generateUuid} from "../../utils/uuid";

const folderService = new folderServiceClass()

class FolderController {
    async getFolderContents(req: Request<{ userId: string, folderId: string }>, res: Response) {
        try {
            const {userId, folderId} = req.params;

            if (!folderId) {
                const result = await folderService.getRootFolder(userId);

                if (result.success) {
                    res.status(200).json(result.folder)
                } else {
                    res.status(404).json({message: 'Error getting folder contents'})
                }
            }

            const result = await folderService.getFolderContents(userId, folderId);

            if (result.success) {
                res.status(200).json(result.folder)
            } else {
                res.status(404).json({message: 'Error getting folder contents'})
            }

        } catch (error) {
            const {statusCode, message} = handleError(error)
            res.status(statusCode).json({message})
        }
    }

    async createFolder(req: Request, res: Response) {
        try {
            const id = generateUuid();
            const folder = {...req.body, id};

            console.log('Folder:', folder)
            const result = await folderService.createFolder(folder)

            if (result.success) {
                res.status(200).json(result)
            } else {
                res.status(404).json({message: 'Error creating folder'})
            }
        } catch (error) {
            const {statusCode, message} = handleError(error)
            res.status(statusCode).json({message})
        }
    }

}

export default new FolderController()
