import { generateUuid } from '../../utils/uuid'
import supabase from '../db/supabase'

export default class FolderService {
	async getOrCreateRootFolder(userId: string) {
		try {
			console.log(`Checking for existing root folder for user: ${userId}`)

			const { data: folderData, error: folderError } = await supabase
				.getClient()
				.from('folders')
				.select('*')
				.eq('user_id', userId)
				.is('parent_id', null)
				.single()

			if (folderError && folderError.code !== 'PGRST116') {
				// "PGRST116" is the code for "No record found"
				throw folderError
			}

			if (folderData) {
				console.log('Root folder found:', folderData)
				return { success: true, folder: folderData }
			} else {
				console.log('No root folder found. Creating new root folder.')

				const newFolder = {
					id: generateUuid(),
					folder_name: 'root',
					parent_id: null,
					user_id: userId,
					created_at: new Date().toISOString(),
				}

				const { data: newFolderData, error: newFolderError } = await supabase
					.getClient()
					.from('folders')
					.insert([newFolder])
					.single()

				if (newFolderError) {
					console.log('Error creating root folder:', newFolderError)
					throw newFolderError
				}

				console.log('Root folder created:', newFolderData)
				return { success: true, folder: newFolderData }
			}
		} catch (error) {
			console.log('Error getting or creating root folder:', error)
			throw new Error(`Error getting or creating root folder: ${error.message}`)
		}
	}
}
