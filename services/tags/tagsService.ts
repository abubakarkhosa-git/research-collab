import supabase from '../db/supabase'

export default class TagsService {
	async createTag(userId: string, name: string, color: string) {
		try {
			const { data, error } = await supabase
				.getClient()
				.from('tags')
				.insert([
					{
						user_id: userId,
						name: name,
						color: color,
						created_at: new Date().toISOString(),
					},
				])

			if (error) {
				console.log('Error creating tag:', error)
				throw error
			}

			console.log('Tag created successfully:', data)
			return { success: true, data }
		} catch (error) {
			console.log('Exception during tag creation:', error)
			return { success: false, error: error.message }
		}
	}

	async deleteTag(tagId: string) {
		try {
			const { error } = await supabase
				.getClient()
				.from('tags')
				.delete()
				.eq('id', tagId)

			if (error) {
				console.log('Error deleting tag:', error)
				throw error
			}

			console.log('Tag deleted successfully')
			return { success: true }
		} catch (error) {
			console.log('Exception during tag deletion:', error)
			return { success: false, error: error.message }
		}
	}

	async getTagsForUser(userId: string) {
		try {
			const { data, error } = await supabase
				.getClient()
				.from('tags')
				.select('*')
				.eq('user_id', userId)

			if (error) {
				console.log('Error getting tags:', error)
				throw error
			}

			console.log('Retrieved tags successfully:', data)
			return { success: true, data }
		} catch (error) {
			console.log('Exception during tags retrieval:', error)
			return { success: false, error: error.message }
		}
	}

	async updateTag(tagId: string, name: string, color: string) {
		try {
			const { data, error } = await supabase
				.getClient()
				.from('tags')
				.update({ name: name, color: color })
				.eq('id', tagId)

			if (error) {
				console.log('Error updating tag:', error)
				throw error
			}

			console.log('Tag updated successfully:', data)
			return { success: true, data }
		} catch (error) {
			console.log('Exception during tag update:', error)
			return { success: false, error: error.message }
		}
	}
}
