import { handleError } from '@utils/erroHandler'
import { Request, Response } from 'express'
import folderServiceClass from '../../services/folder/folderService'

const folderService = new folderServiceClass()

class FolderController {
	async getFolderContents(req: Request<{ folderId: string }>, res: Response) {
		try {
			const { folderId } = req.params
			const result = await folderService.getFolderContents(folderId)

			if (result) {
				res.status(200).json(result.data)
			} else {
				res.status(404).json({ message: 'Error getting folder contents' })
			}
		} catch (error) {
			const { statusCode, message } = handleError(error)
			res.status(statusCode).json({ message })
		}
	}
}

export default new FolderController()
