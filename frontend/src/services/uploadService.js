// Uploads one image to Cloudinary and returns its public link.
// Uses plain fetch (not api.js) so your login token is never sent to Cloudinary.

const CLOUD_NAME = 'xl7gr1jn'
const UPLOAD_PRESET = 'demandx_unsigned'

export async function uploadImage(file) {
  const data = new FormData()
  data.append('file', file)
  data.append('upload_preset', UPLOAD_PRESET)

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: 'POST', body: data }
  )

  if (!res.ok) {
    throw new Error('Image upload failed. Please try again.')
  }

  const json = await res.json()
  return json.secure_url
}