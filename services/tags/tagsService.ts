import {TagDB, TagDBUpdate} from 'types/types'
import supabase from '../db/supabase'

export default class TagsService {
    async createTag(item: TagDB) {
        try {
            console.log('Creating tags with ID:', item.id)
            const {data, error} = await supabase
                .getClient()
                .from('tags')
                .insert([
                    {
                        ...item,
                        created_at: new Date().toISOString()
                    }
                ])

            if (error) {
                console.log('Error getting tags from DB:', error)
                throw error
            }

            console.log('Tags retrieved from DB successfully:', data)
            return {success: true, data}
        } catch (error) {
            console.log('Exception during tags retrieval:', error)
            return {success: false, error: error.message}
        }
    }

    async deleteTag(item_id: string) {
        try {
            console.log('Deleting tags from DB with ID:', item_id)
            const {error} = await supabase
                .getClient()
                .from('tags')
                .delete()
                .eq('id', item_id)

            if (error) {
                console.log('Error deleting tag from DB:', error)
                throw error
            }

            console.log('Tag deleted from DB successfully')
            return {success: true}
        } catch (error) {
            console.log('Exception during tag deletion:', error)
            return {success: false, error: error.message}
        }
    }

    async getAllTags(user_id: string) {
        try {
            console.log('Getting all tags for user ID:', user_id)
            const {data, error} = await supabase
                .getClient()
                .from('tags')
                .select('*')
                .eq('user_id', user_id)

            if (error) {
                console.log('Error getting tags from DB:', error)
                throw error
            }

            console.log('Tags retrieved from DB successfully:', data)
            return {success: true, data: data as TagDB[]}
        } catch (error) {
            console.log('Exception during tags retrieval:', error)
            return {success: false, error: error.message}
        }
    }

    async updateTag(item: TagDBUpdate, tagId: string) {
        try {
            console.log('Updating tags with ID:', tagId)
            const {data, error} = await supabase
                .getClient()
                .from('tags')
                .update([
                    {
                        ...item
                    }
                ])
                .eq('id', tagId)

            if (error) {
                console.log('Error updating tags from DB:', error)
                throw error
            }

            console.log('Tags updated from DB successfully:', data)
            return {success: true, data}
        } catch (error) {
            console.log('Exception during tags update:', error)
            return {success: false, error: error.message}
        }
    }
}
