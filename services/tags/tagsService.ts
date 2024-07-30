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

	async addTagToFile(fileId: string, tagId: string) {
		try {
			const { data: fileData, error: fileError } = await supabase
				.getClient()
				.from('files')
				.select('file_tags')
				.eq('id', fileId)
				.single()

			if (fileError) {
				console.log('Error retrieving file:', fileError)
				throw fileError
			}

			let currentTags = fileData.file_tags || []

			if (!currentTags.includes(tagId)) {
				currentTags.push(tagId)
			}

			const { data, error } = await supabase
				.getClient()
				.from('files')
				.update({ file_tags: currentTags })
				.eq('id', fileId)

			if (error) {
				console.log('Error updating file tags:', error)
				throw error
			}

			console.log('Tag added to file successfully:', data)
			return { success: true, data }
		} catch (error) {
			console.log('Exception during adding tag to file:', error)
			return { success: false, error: error.message }
		}
	}

	async removeTagFromFile(fileId: string, tagId: string) {
		try {
			const { data, error } = await supabase
				.getClient()
				.from('files')
				.select('file_tags')
				.eq('id', fileId)
				.single()

			if (error) {
				console.log('Error retrieving file:', error)
				throw error
			}

			const fileTags = data.file_tags || []
			const updatedTags = fileTags.filter((id: string) => id !== tagId)

			const { error: updateError } = await supabase
				.getClient()
				.from('files')
				.update({ file_tags: updatedTags })
				.eq('id', fileId)

			if (updateError) {
				console.log('Error updating file tags:', updateError)
				throw updateError
			}

			console.log('Tag removed from file successfully')
			return { success: true, data: updatedTags }
		} catch (error) {
			console.log('Exception during tag removal from file:', error)
			return { success: false, error: error.message }
		}
	}
}
