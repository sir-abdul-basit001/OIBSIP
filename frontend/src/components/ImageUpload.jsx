import { useRef, useState } from "react"
import { ImagePlus, Loader2, X } from "lucide-react"
import toast from "react-hot-toast"
import api from "../utils/api"

export default function ImageUpload({ value, onChange }) {
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef(null)

  const handleFile = async (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"]

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, PNG or WEBP images are allowed")
      e.target.value = ""
      return
    }

    if (file.size > 3 * 1024 * 1024) {
      toast.error("Image must be smaller than 3MB")
      e.target.value = ""
      return
    }

    const form = new FormData()
    form.append("image", file)

    setUploading(true)

    try {
      const { data } = await api.post("/uploads/image", form, {
        headers: {
          "Content-Type": undefined,
        },
      })

      const imageUrl = data?.data?.url

      if (!imageUrl) {
        throw new Error("Server did not return an image URL")
      }

      onChange(imageUrl)
      toast.success("Image uploaded successfully")
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || "Image upload failed",
      )
    } finally {
      setUploading(false)
      e.target.value = ""
    }
  }

  const removeImage = () => {
    onChange("")

    if (inputRef.current) {
      inputRef.current.value = ""
    }
  }

  return (
    <div className="space-y-3">
      {value ? (
        <div className="relative h-40 w-40">
          <img
            src={value}
            alt="Pizza preview"
            className="h-40 w-40 rounded-xl border border-white/10 object-cover"
          />

          <button
            type="button"
            onClick={removeImage}
            disabled={uploading}
            className="absolute -right-2 -top-2 rounded-full bg-red-600 p-2 text-white shadow-lg transition hover:bg-red-700 disabled:opacity-50"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <label className="flex h-40 w-40 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-white/20 bg-[#1d2b20] text-sm text-[#a3afa5] transition hover:border-[#b8f52a] hover:text-[#b8f52a]">
          {uploading ? (
            <Loader2 size={28} className="animate-spin" />
          ) : (
            <ImagePlus size={28} />
          )}

          <span>{uploading ? "Uploading..." : "Upload image"}</span>

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFile}
            disabled={uploading}
            className="hidden"
          />
        </label>
      )}

      <p className="text-xs text-[#849187]">
        JPG, PNG or WEBP. Maximum size: 3MB.
      </p>
    </div>
  )
}
