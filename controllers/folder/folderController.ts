import { handleError } from '@utils/erroHandler'
import { Request, Response } from 'express'
import folderServiceClass from '../../services/folder/folderService'

const folderService = new folderServiceClass()

class FolderController {
	async getFolderContents(req: Request<{ userId: string }>, res: Response) {
		try {
			const { userId } = req.params;
			console.log('userId:', userId)

			const result = await folderService.getOrCreateRootFolder(userId)

			if (result.success) {
				res.status(200).json(result.folder)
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
