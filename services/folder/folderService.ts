import {generateUuid} from '../../utils/uuid'
import supabase from '../db/supabase'

export default class FolderService {
    async getOrCreateRootFolder(userId: string) {
        try {
            const {data: folderData, error: folderError} = await supabase
                .getClient()
                .from('folders')
                .select('*, files(*), folders(*, folders(*))')
                .eq('user_id', userId)
                .eq('is_root', true)
                .single()

            if (folderError && folderError.code !== 'PGRST116') {
                // "PGRST116" is the code for "No record found"
                throw folderError
            }

            if (folderData) {
                return {success: true, folder: folderData}
            } else {
                const newFolder = {
                    id: generateUuid(),
                    folder_name: 'root',
                    parent_id: null,
                    user_id: userId,
                    created_at: new Date().toISOString(),
                }

                const {data: newFolderData, error: newFolderError} = await supabase
                    .getClient()
                    .from('folders')
                    .insert([newFolder])
                    .single()

                if (newFolderError) {
                    console.log('Error creating root folder:', newFolderError)
                    throw newFolderError
                }

                return {success: true, folder: newFolderData}
            }
        } catch (error) {
            throw new Error(`Error getting or creating root folder: ${error.message}`)
        }
    }
}
